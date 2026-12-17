export { log, report, redis } from './runtime';
import { Module } from '@nestjs/common';
import { IdentityModule } from './modules/identity';
import { CompanyModule } from './modules/company';
import { BillingModule } from './modules/billing';
import { ChannelsModule } from './modules/channels';
import { ConversationModule } from './modules/conversation';
import { KnowledgeModule } from './modules/knowledge';
import { AiModule } from './modules/ai';
import { CrmModule } from './modules/crm';
import { AutomationModule } from './modules/automation';
import { AnalyticsModule } from './modules/analytics';
import { NotificationsModule } from './modules/notifications';
@Module({
  imports: [
    IdentityModule,
    CompanyModule,
    BillingModule,
    ChannelsModule,
    ConversationModule,
    KnowledgeModule,
    AiModule,
    CrmModule,
    AutomationModule,
    AnalyticsModule,
    NotificationsModule,
  ],
})
export class CoreModule {}
export { workerKey } from './runtime';
export { withTenant, closeDatabase, type TenantTransaction } from './db/tenant';
export * from './modules/ops';
