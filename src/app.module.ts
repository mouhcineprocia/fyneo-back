import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { OnboardingModule } from './onboarding/onboarding.module';
import { ProjectModule } from './project/project.module';

@Module({
  imports: [DatabaseModule, AuthModule, UsersModule, OrganizationsModule, OnboardingModule, ProjectModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
