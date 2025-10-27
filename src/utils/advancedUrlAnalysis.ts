export interface AdvancedAnalysisFeatures {
  hasHttps: boolean;
  hasSelfSignedCert: boolean;
  hasExpiredCert: boolean;
  
  hasIpAddress: boolean;
  isPrivateIp: boolean;
  hasUnusualPort: boolean;
  
  hasSuspiciousTld: boolean;
  subdomainCount: number;
  hasExcessiveSubdomains: boolean;
  domainAge: number | null;
  isNewDomain: boolean;
  
  hasHyphens: boolean;
  hasAtSymbol: boolean;
  hasDoubleSlash: boolean;
  urlLength: number;
  isExcessiveLength: boolean;
  pathDepth: number;
  queryParamCount: number;
  
  entropy: number;
  hasHighEntropy: boolean;
  hasRandomString: boolean;
  
  hasRedirectParams: boolean;
  hasSuspiciousParams: boolean;
  hasBase64Content: boolean;
  
  hasDoubleExtension: boolean;
  hasExecutableExtension: boolean;
  hasSuspiciousFileName: boolean;
  
  hasPunycode: boolean;
  hasHomographAttack: boolean;
  hasUrlEncoding: boolean;
  
  hasBrandKeywords: boolean;
  suspectedBrand: string | null;
  impersonationScore: number;
}

export interface AdvancedAnalysisResult {
  score: number;
  verdict: 'SAFE' | 'SUSPICIOUS' | 'PHISHING';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  features: AdvancedAnalysisFeatures;
  normalizedDomain: string;
  detailedReasons: string[];
  recommendations: string[];
}

const THREAT_INDICATORS = {
  SUSPICIOUS_TLDS: [
    '.tk', '.ml', '.ga', '.cf', '.zip', '.download', '.review', 
    '.click', '.link', '.stream', '.online', '.top', '.xyz', 
    '.gq', '.pw', '.cc', '.info', '.biz', '.mobi'
  ],
  
  BRAND_KEYWORDS: [
    'paypal', 'amazon', 'apple', 'microsoft', 'google', 'facebook',
    'instagram', 'twitter', 'linkedin', 'netflix', 'spotify',
    'dropbox', 'adobe', 'samsung', 'sony', 'ebay', 'walmart',
    'target', 'bestbuy', 'costco', 'bank', 'visa', 'mastercard',
    'americanexpress', 'chase', 'wellsfargo', 'bankofamerica'
  ],
  
  REDIRECT_PARAMS: [
    'redirect', 'url', 'next', 'return', 'continue', 'goto', 
    'target', 'destination', 'forward', 'redir', 'link'
  ],
  
  EXECUTABLE_EXTENSIONS: [
    '.exe', '.bat', '.cmd', '.scr', '.pif', '.com', '.jar',
    '.vbs', '.js', '.jar', '.app', '.deb', '.rpm'
  ],
  
  SUSPICIOUS_KEYWORDS: [
    'login', 'signin', 'verify', 'update', 'secure', 'account',
    'suspended', 'expired', 'confirm', 'validation', 'billing'
  ]
};
function calculateEntropy(str: string): number {
  const len = str.length;
  const frequencies: { [key: string]: number } = {};
  
  for (const char of str) {
    frequencies[char] = (frequencies[char] || 0) + 1;
  }
  
  let entropy = 0;
  for (const freq of Object.values(frequencies)) {
    const p = freq / len;
    entropy -= p * Math.log2(p);
  }
  
  return entropy;
}

function detectHomographAttack(domain: string): boolean {
  const homographs = {
    'a': ['а', 'ạ', 'ä', 'à', 'á'],
    'o': ['о', 'ọ', 'ö', 'ò', 'ó'],
    'e': ['е', 'ẹ', 'ë', 'è', 'é'],
    'p': ['р', 'ṗ'],
    'c': ['с', 'ç'],
    'x': ['х', 'ẍ'],
    'y': ['у', 'ỵ', 'ÿ']
  };
  
  for (const [, variants] of Object.entries(homographs)) {
    for (const variant of variants) {
      if (domain.includes(variant)) {
        return true;
      }
    }
  }
  return false;
}

function detectBrandImpersonation(url: string, domain: string): {
  hasBrandKeywords: boolean;
  suspectedBrand: string | null;
  impersonationScore: number;
} {
  const urlLower = url.toLowerCase();
  const domainLower = domain.toLowerCase();
  
  let suspectedBrand = null;
  let maxScore = 0;
  
  for (const brand of THREAT_INDICATORS.BRAND_KEYWORDS) {
    let score = 0;
    
    if (domainLower.includes(brand)) {
      score += 40;
      
      if (domainLower.includes(`${brand}.com`) || 
          domainLower.includes(`${brand}-`) ||
          domainLower.includes(`${brand}_`)) {
        score += 30;
      }
    }
    
    if (urlLower.includes(brand)) {
      score += 20;
    }
    
    if (score > maxScore) {
      maxScore = score;
      suspectedBrand = brand;
    }
  }
  
  return {
    hasBrandKeywords: maxScore > 20,
    suspectedBrand: maxScore > 40 ? suspectedBrand : null,
    impersonationScore: maxScore
  };
}

function isPrivateIP(ip: string): boolean {
  const privateRanges = [
    /^10\./,
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
    /^192\.168\./,
    /^127\./,
    /^0\./,
    /^169\.254\./,
    /^::1$/,
    /^fe80:/,
    /^fc00:/
  ];
  
  return privateRanges.some(range => range.test(ip));
}

export function analyzeUrlAdvanced(url: string): AdvancedAnalysisResult {
  let normalizedUrl: URL;
  const detailedReasons: string[] = [];
  const recommendations: string[] = [];
  
  try {
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'http://' + url;
    }
    normalizedUrl = new URL(url);
  } catch {
    return {
      score: 0,
      verdict: 'PHISHING',
      riskLevel: 'CRITICAL',
      features: getDefaultAdvancedFeatures(),
      normalizedDomain: 'invalid',
      detailedReasons: ['Invalid URL format'],
      recommendations: ['Do not visit this URL']
    };
  }
  
  const domain = normalizedUrl.hostname;
  const pathname = normalizedUrl.pathname;
  const search = normalizedUrl.search;
  
  const features: AdvancedAnalysisFeatures = {
    hasHttps: normalizedUrl.protocol === 'https:',
    hasSelfSignedCert: false,
    hasExpiredCert: false,
    
    hasIpAddress: /^\d+\.\d+\.\d+\.\d+$/.test(domain),
    isPrivateIp: /^\d+\.\d+\.\d+\.\d+$/.test(domain) ? isPrivateIP(domain) : false,
    hasUnusualPort: normalizedUrl.port !== '' && !['80', '443'].includes(normalizedUrl.port),
    
    hasSuspiciousTld: THREAT_INDICATORS.SUSPICIOUS_TLDS.some(tld => domain.endsWith(tld)),
    subdomainCount: domain.split('.').length - 2,
    hasExcessiveSubdomains: domain.split('.').length > 4,
    domainAge: null,
    isNewDomain: false,
    
    hasHyphens: domain.includes('-'),
    hasAtSymbol: url.includes('@'),
    hasDoubleSlash: url.includes('//') && url.indexOf('//') !== url.indexOf('://') + 1,
    urlLength: url.length,
    isExcessiveLength: url.length > 100,
    pathDepth: pathname.split('/').filter(Boolean).length,
    queryParamCount: new URLSearchParams(search).size,
    
    entropy: calculateEntropy(domain),
    hasHighEntropy: calculateEntropy(domain) > 4.5,
    hasRandomString: /[0-9]{8,}|[a-z]{15,}/.test(domain),
    hasRedirectParams: THREAT_INDICATORS.REDIRECT_PARAMS.some(param => 
      new URLSearchParams(search).has(param)
    ),
    hasSuspiciousParams: Array.from(new URLSearchParams(search).keys()).some(key =>
      THREAT_INDICATORS.SUSPICIOUS_KEYWORDS.some(keyword => key.includes(keyword))
    ),
    hasBase64Content: /[A-Za-z0-9+/]{20,}={0,2}/.test(url),
    
    hasDoubleExtension: /\.[a-z]{2,4}\.[a-z]{2,4}$/i.test(pathname),
    hasExecutableExtension: THREAT_INDICATORS.EXECUTABLE_EXTENSIONS.some(ext => 
      pathname.toLowerCase().endsWith(ext)
    ),
    hasSuspiciousFileName: /\.(html|htm)\.(exe|scr|bat|cmd)$/i.test(pathname),
    
    hasPunycode: domain.startsWith('xn--'),
    hasHomographAttack: detectHomographAttack(domain),
    hasUrlEncoding: /%[0-9A-Fa-f]{2}/.test(url),
    
    ...detectBrandImpersonation(url, domain)
  };
  
  let score = 100;
  if (!features.hasHttps) {
    score -= 15;
    detailedReasons.push('🔒 No HTTPS encryption');
    recommendations.push('Look for secure HTTPS URLs');
  }
  
  if (features.hasIpAddress) {
    score -= 25;
    detailedReasons.push('🌐 IP address used instead of domain name');
    
    if (features.isPrivateIp) {
      score -= 15;
      detailedReasons.push('🏠 Private/Local IP address detected');
    }
  }
  
  if (features.hasUnusualPort) {
    score -= 10;
    detailedReasons.push('🔌 Unusual port number detected');
  }
  
  if (features.hasSuspiciousTld) {
    score -= 20;
    detailedReasons.push('⚠️ Suspicious top-level domain (.tk, .ml, etc.)');
    recommendations.push('Be cautious of free or unusual domain extensions');
  }
  
  if (features.hasExcessiveSubdomains) {
    score -= 15;
    detailedReasons.push('🌀 Excessive subdomains detected');
  }
  
  if (features.hasAtSymbol) {
    score -= 30;
    detailedReasons.push('✖️ @ symbol detected (potential redirect trick)');
  }
  
  if (features.hasDoubleSlash) {
    score -= 20;
    detailedReasons.push('⚠️ Double slash in URL path');
  }
  
  if (features.isExcessiveLength) {
    score -= 10;
    detailedReasons.push('🧩 Unusually long URL');
  }
  
  if (features.hasHighEntropy) {
    score -= 15;
    detailedReasons.push('🎲 High randomness in domain name');
  }
  
  if (features.hasRandomString) {
    score -= 10;
    detailedReasons.push('🔤 Random character sequences detected');
  }
  
  if (features.hasRedirectParams) {
    score -= 20;
    detailedReasons.push('🔁 Redirect parameters detected');
  }
  
  if (features.hasBase64Content) {
    score -= 15;
    detailedReasons.push('🧮 Base64 encoded content detected');
  }
  
  if (features.hasDoubleExtension) {
    score -= 25;
    detailedReasons.push('🧾 Double file extension detected');
    recommendations.push('Avoid downloading files with double extensions');
  }
  
  if (features.hasExecutableExtension) {
    score -= 30;
    detailedReasons.push('💀 Executable file detected');
    recommendations.push('Never download executable files from untrusted sources');
  }
  
  if (features.hasPunycode) {
    score -= 25;
    detailedReasons.push('🚫 Punycode domain detected');
    recommendations.push('Be wary of international domain names');
  }
  
  if (features.hasHomographAttack) {
    score -= 30;
    detailedReasons.push('🪞 Homograph attack detected (look-alike characters)');
  }
  
  if (features.impersonationScore > 60) {
    score -= 35;
    detailedReasons.push(`🎭 Suspected ${features.suspectedBrand} impersonation`);
    recommendations.push(`Verify this is the official ${features.suspectedBrand} website`);
  } else if (features.impersonationScore > 40) {
    score -= 20;
    detailedReasons.push(`⚠️ Possible brand impersonation detected`);
  }
  
  score = Math.max(0, score);
  let verdict: 'SAFE' | 'SUSPICIOUS' | 'PHISHING';
  let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  
  if (score >= 80) {
    verdict = 'SAFE';
    riskLevel = 'LOW';
  } else if (score >= 60) {
    verdict = 'SUSPICIOUS';
    riskLevel = 'MEDIUM';
  } else if (score >= 30) {
    verdict = 'SUSPICIOUS';
    riskLevel = 'HIGH';
  } else {
    verdict = 'PHISHING';
    riskLevel = 'CRITICAL';
  }
  
  if (score >= 80) {
    detailedReasons.push('✅ Strong security indicators');
    if (features.hasHttps) {
      detailedReasons.push('🔒 Secure HTTPS connection');
    }
  }
  if (riskLevel !== 'LOW') {
    recommendations.push('Verify the URL with the official source');
    recommendations.push('Check for spelling mistakes in the domain');
    recommendations.push('Look for official security certificates');
  }
  
  return {
    score,
    verdict,
    riskLevel,
    features,
    normalizedDomain: domain,
    detailedReasons,
    recommendations
  };
}

function getDefaultAdvancedFeatures(): AdvancedAnalysisFeatures {
  return {
    hasHttps: false,
    hasSelfSignedCert: false,
    hasExpiredCert: false,
    hasIpAddress: false,
    isPrivateIp: false,
    hasUnusualPort: false,
    hasSuspiciousTld: false,
    subdomainCount: 0,
    hasExcessiveSubdomains: false,
    domainAge: null,
    isNewDomain: false,
    hasHyphens: false,
    hasAtSymbol: false,
    hasDoubleSlash: false,
    urlLength: 0,
    isExcessiveLength: false,
    pathDepth: 0,
    queryParamCount: 0,
    entropy: 0,
    hasHighEntropy: false,
    hasRandomString: false,
    hasRedirectParams: false,
    hasSuspiciousParams: false,
    hasBase64Content: false,
    hasDoubleExtension: false,
    hasExecutableExtension: false,
    hasSuspiciousFileName: false,
    hasPunycode: false,
    hasHomographAttack: false,
    hasUrlEncoding: false,
    hasBrandKeywords: false,
    suspectedBrand: null,
    impersonationScore: 0
  };
}

export function analyzeUrl(url: string) {
  const advancedResult = analyzeUrlAdvanced(url);
  return {
    score: advancedResult.score,
    verdict: advancedResult.verdict,
    features: {
      hasHttps: advancedResult.features.hasHttps,
      hasIpAddress: advancedResult.features.hasIpAddress,
      hasSuspiciousTld: advancedResult.features.hasSuspiciousTld,
      subdomainCount: advancedResult.features.subdomainCount,
      hasHyphens: advancedResult.features.hasHyphens,
      hasAtSymbol: advancedResult.features.hasAtSymbol,
      urlLength: advancedResult.features.urlLength,
      entropy: advancedResult.features.entropy,
      hasRedirect: advancedResult.features.hasRedirectParams,
      pathDepth: advancedResult.features.pathDepth,
      queryParamCount: advancedResult.features.queryParamCount,
    },
    normalizedDomain: advancedResult.normalizedDomain,
    details: advancedResult.detailedReasons,
    recommendations: advancedResult.recommendations
  };
}

export function getVerdictColor(verdict: string): string {
  switch (verdict) {
    case 'SAFE': return '#10B981';
    case 'SUSPICIOUS': return '#F59E0B';
    case 'PHISHING': return '#EF4444';
    default: return '#6B7280';
  }
}

export function getScoreColor(score: number): string {
  if (score >= 80) return '#10B981';
  if (score >= 60) return '#F59E0B';
  if (score >= 30) return '#FF6B35';
  return '#EF4444';
}

export function getRiskLevelColor(riskLevel: string): string {
  switch (riskLevel) {
    case 'LOW': return '#10B981';
    case 'MEDIUM': return '#F59E0B';
    case 'HIGH': return '#FF6B35';
    case 'CRITICAL': return '#EF4444';
    default: return '#6B7280';
  }
}