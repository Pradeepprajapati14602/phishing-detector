import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('id');
    const deleteType = searchParams.get('type');

    if (deleteType === 'test') {
      const deletedUsers = await prisma.user.deleteMany({
        where: {
          OR: [
            { email: { contains: 'test' } },
            { email: { contains: 'debug' } },
            { name: { contains: 'Test' } },
            { name: { contains: 'Debug' } }
          ]
        }
      });

      console.log(`🗑️ Deleted ${deletedUsers.count} test users`);

      return NextResponse.json({
        success: true,
        message: `Deleted ${deletedUsers.count} test users`,
        deletedCount: deletedUsers.count
      });
    }

    if (deleteType === 'single' && userId) {
      const deletedUser = await prisma.user.delete({
        where: { id: userId }
      });

      console.log(`🗑️ Deleted user: ${deletedUser.email}`);

      return NextResponse.json({
        success: true,
        message: `Deleted user: ${deletedUser.email}`,
        deletedUser
      });
    }

    return NextResponse.json({
      success: false,
      error: 'Invalid delete operation'
    }, { status: 400 });

  } catch (error) {
    console.error('Delete user error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to delete users'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'cleanup') {
      const result = await prisma.$transaction(async (tx) => {
        const testUsers = await tx.user.findMany({
          where: {
            OR: [
              { email: { contains: 'test' } },
              { email: { contains: 'debug' } },
              { name: { contains: 'Test' } },
              { name: { contains: 'Debug' } }
            ]
          },
          select: { id: true }
        });

        const testUserIds = testUsers.map(u => u.id);

        const deletedUrlChecks = await tx.urlCheck.deleteMany({
          where: {
            userId: { in: testUserIds }
          }
        });

        const deletedUsers = await tx.user.deleteMany({
          where: {
            OR: [
              { email: { contains: 'test' } },
              { email: { contains: 'debug' } },
              { name: { contains: 'Test' } },
              { name: { contains: 'Debug' } }
            ]
          }
        });

        return {
          deletedUsers: deletedUsers.count,
          deletedUrlChecks: deletedUrlChecks.count
        };
      });

      console.log(`🧹 Cleanup completed: ${result.deletedUsers} users, ${result.deletedUrlChecks} URL checks deleted`);

      return NextResponse.json({
        success: true,
        message: `Cleanup completed successfully`,
        ...result
      });
    }

    return NextResponse.json({
      success: false,
      error: 'Invalid action'
    }, { status: 400 });

  } catch (error) {
    console.error('Cleanup error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to cleanup test data'
    }, { status: 500 });
  }
}