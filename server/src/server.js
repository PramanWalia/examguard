import bcrypt from 'bcrypt';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { config } from './config/env.js';
import { startAutoSubmitJob } from './jobs/autoSubmit.js';
import { createRepositoryFactory } from './repositories/index.js';
import { seedRepositories } from './seed.js';

const start = async () => {
  if (config.NODE_ENV === 'production' && config.REPOSITORY_DRIVER !== 'mongo') {
    throw new Error('Production requires REPOSITORY_DRIVER=mongo.');
  }

  if (config.REPOSITORY_DRIVER === 'mongo') {
    await connectDatabase();
  }

  const repos = createRepositoryFactory(config.REPOSITORY_DRIVER);

  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    if (process.env.ADMIN_PASSWORD.length < 8) {
      throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
    }
    const adminEmail = process.env.ADMIN_EMAIL.trim().toLowerCase();
    const existing = await repos.userRepo.findByEmail(adminEmail);
    if (!existing) {
      const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, config.BCRYPT_ROUNDS);
      await repos.userRepo.create({
        name: process.env.ADMIN_NAME?.trim() || 'System Administrator',
        email: adminEmail,
        passwordHash,
        role: 'admin',
        isActive: true,
      });
      console.log(`Administrator ${adminEmail} initialized.`);
    }
  }

  if (config.SEED_ON_START) {
    if (config.NODE_ENV === 'production') {
      throw new Error('Refusing to seed database when NODE_ENV=production.');
    }
    await seedRepositories(repos);
  }

  const app = createApp({ repos });
  const cronTask = startAutoSubmitJob(repos);

  const server = app.listen(config.PORT, () => {
    console.log(
      `ExamGuard API listening on http://localhost:${config.PORT} (${config.NODE_ENV}, driver=${config.REPOSITORY_DRIVER})`,
    );
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received, shutting down gracefully...`);
    cronTask?.stop?.();
    const forceTimer = setTimeout(() => {
      console.error('Forced exit after shutdown timeout.');
      process.exit(1);
    }, 10_000);
    forceTimer.unref?.();

    server.close(async () => {
      try {
        if (config.REPOSITORY_DRIVER === 'mongo') {
          await disconnectDatabase();
        }
      } catch (error) {
        console.error('Error while disconnecting database:', error);
      } finally {
        clearTimeout(forceTimer);
        process.exit(0);
      }
    });
    server.closeAllConnections?.();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
