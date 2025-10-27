

export interface AnalysisFeatures {
  hasHttps: boolean;
  hasIpAddress: boolean;
  hasSuspiciousTld: boolean;
  subdomainCount: number;
  hasHyphens: boolean;
  hasAtSymbol: boolean;
  urlLength: number;
  entropy: number;
  hasRedirect: boolean;
  pathDepth: number;
  queryParamCount: number;
}

export interface AnalysisResult {
  score: number;
  verdict: 'SAFE' | 'SUSPICIOUS' | 'PHISHING';
  features: AnalysisFeatures;
  normalizedDomain: string;
}

const SUSPICIOUS_TLDS = [
  '.tk', '.ml', '.ga', '.cf', '.zip', '.download', 
  '.review', '.click', '.link', '.stream', '.online'
];

const REDIRECT_PARAMS = ['redirect', 'url', 'next', 'return', 'continue', 'goto'];

export function analyzeUrl(url: string): AnalysisResult {
  let normalizedUrl: URL;
  
  try {
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'http://' + url;
    }
    normalizedUrl = new URL(url);
  } catch {
    return {
      score: 0,
      verdict: 'PHISHING',
      features: getDefaultFeatures(),
      normalizedDomain: 'invalid-url'
    };
  }

  const features = extractFeatures(normalizedUrl);
  const score = calculateRiskScore(features);
  const verdict = determineVerdict(score);
  
  return {
    score,
    verdict,
    features,
    normalizedDomain: normalizedUrl.hostname.toLowerCase()
  };
}

function extractFeatures(url: URL): AnalysisFeatures {
  const hostname = url.hostname.toLowerCase();
  const pathname = url.pathname;
  const search = url.search;
  const fullUrl = url.toString();

  const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  const hasIpAddress = ipRegex.test(hostname);

  const hasSuspiciousTld = SUSPICIOUS_TLDS.some(tld => hostname.endsWith(tld));

  const domainParts = hostname.split('.');
  const subdomainCount = Math.max(0, domainParts.length - 2);

  const hasHyphens = hostname.includes('-');
  const hasAtSymbol = fullUrl.includes('@');

  const entropy = calculateEntropy(hostname);

  const searchParams = new URLSearchParams(search);
  const hasRedirect = REDIRECT_PARAMS.some(param => searchParams.has(param));
  const pathDepth = pathname.split('/').filter(p => p.length > 0).length;
  const queryParamCount = Array.from(searchParams.keys()).length;

  return {
    hasHttps: url.protocol === 'https:',
    hasIpAddress,
    hasSuspiciousTld,
    subdomainCount,
    hasHyphens,
    hasAtSymbol,
    urlLength: fullUrl.length,
    entropy,
    hasRedirect,
    pathDepth,
    queryParamCount
  };
}

function calculateEntropy(str: string): number {
  const freq: Record<string, number> = {};
  
  for (const char of str) {
    freq[char] = (freq[char] || 0) + 1;
  }
  
  let entropy = 0;
  const len = str.length;
  
  for (const char in freq) {
    const p = freq[char] / len;
    entropy -= p * Math.log2(p);
  }
  
  return entropy;
}

function calculateRiskScore(features: AnalysisFeatures): number {
  let score = 100;
  
  if (!features.hasHttps) {
    score -= 15;
  }
  
  if (features.hasIpAddress) {
    score -= 25;
  }
  
  if (features.hasSuspiciousTld) {
    score -= 20;
  }
  
  if (features.subdomainCount > 3) {
    score -= 15;
  } else if (features.subdomainCount > 1) {
    score -= 5;
  }
  
  if (features.hasHyphens && features.subdomainCount > 1) {
    score -= 10;
  }
  
  if (features.hasAtSymbol) {
    score -= 20;
  }
  
  if (features.urlLength > 200) {
    score -= 15;
  } else if (features.urlLength > 100) {
    score -= 8;
  }
  
  if (features.entropy > 4.5) {
    score -= 12;
  } else if (features.entropy > 4.0) {
    score -= 6;
  }
  
  if (features.hasRedirect) {
    score -= 10;
  }
  
  if (features.pathDepth > 5) {
    score -= 8;
  }
  
  if (features.queryParamCount > 10) {
    score -= 5;
  }
  
  return Math.max(0, Math.min(100, score));
}

function determineVerdict(score: number): 'SAFE' | 'SUSPICIOUS' | 'PHISHING' {
  if (score >= 80) return 'SAFE';
  if (score >= 50) return 'SUSPICIOUS';
  return 'PHISHING';
}

function getDefaultFeatures(): AnalysisFeatures {
  return {
    hasHttps: false,
    hasIpAddress: false,
    hasSuspiciousTld: false,
    subdomainCount: 0,
    hasHyphens: false,
    hasAtSymbol: false,
    urlLength: 0,
    entropy: 0,
    hasRedirect: false,
    pathDepth: 0,
    queryParamCount: 0
  };
}

export function getVerdictColor(verdict: string): string {
  switch (verdict) {
    case 'SAFE': return '#22C55E';
    case 'SUSPICIOUS': return '#FACC15';
    case 'PHISHING': return '#FF4C4C';
    default: return '#9CA3AF';
  }
}

export function getScoreColor(score: number): string {
  if (score >= 80) return '#22C55E';
  if (score >= 50) return '#FACC15';
  return '#FF4C4C';
}