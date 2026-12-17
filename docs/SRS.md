**UTTOR AI**

**Software Requirements Specification**

**Version 2.0 \| Development Draft**

| **Prepared by**     | Md. Mahedi Zaman                                |
|---------------------|-------------------------------------------------|
| **Document date**   | 17 December 2026                                |
| **Document status** | Draft for technical review and approval         |
| **Product type**    | Multi-tenant AI Chatbot + CRM + Automation SaaS |

| **Product vision:** একটি multi-tenant SaaS platform, যেখানে প্রতিটি কোম্পানি নিজের knowledge base ব্যবহার করে Website, Facebook Messenger, Instagram, WhatsApp ও Facebook Comments-এ AI interaction চালাবে; conversation থেকে lead তৈরি হবে; team CRM ও automation দিয়ে follow-up করবে। |
|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|

| **MVP scope decision:** Instagram, WhatsApp, Facebook comment auto-reply, advanced employee performance analytics, visual custom automation builder এবং microservices architecture - সবগুলোই প্রথম MVP scope-এর অন্তর্ভুক্ত। |
|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|

**এই ডকুমেন্টের উদ্দেশ্য**

এই SRS-এ product scope, user role, functional requirements, AI ও knowledge workflow, credit calculation, channel integration, CRM, automation, analytics, architecture, database, security, performance, testing এবং developer deliverables নির্ধারণ করা হয়েছে।

# **ডকুমেন্ট গাইড**

এই ডকুমেন্টটি Uttor AI-এর Draft v1-এর উন্নত সংস্করণ। Draft v1-এর মূল উদ্দেশ্য ও প্রয়োজনীয় feature রাখা হয়েছে; পাশাপাশি নতুন business logic ও production requirements যুক্ত করা হয়েছে।

| **চিহ্ন**         | **অর্থ**                                                                        |
|------------------|--------------------------------------------------------------------------------|
| MUST             | MVP acceptance-এর জন্য বাধ্যতামূলক requirement।                                   |
| SHOULD           | MVP-তে অন্তর্ভুক্ত করার সুপারিশ; কোনো পরিবর্তন হলে product owner-এর approval লাগবে।  |
| LATER            | MVP-এর পরের release-এর জন্য; MVP delivery আটকে রাখবে না।                        |
| প্রস্তাবিত default | এই ডকুমেন্টে কোনো business rule নির্দিষ্ট না থাকলে development-এর প্রাথমিক default। |

## **সূচিপত্র**

> 1\. Product overview, goals ও MVP scope
>
> 2\. User roles ও permission
>
> 3\. Super Admin ও Company Dashboard
>
> 4\. Knowledge Base Management, category ও activation control
>
> 5\. Knowledge Base Testing Environment
>
> 6\. AI chatbot behavior ও response quality
>
> 7\. Conversation Inbox, Human Takeover ও AI pause/resume
>
> 8\. Channel integration: Website, Messenger, Instagram, WhatsApp, Facebook Comments
>
> 9\. Lead Management ও CRM
>
> 10\. Custom Automation Builder
>
> 11\. Analytics ও Employee Performance Dashboard
>
> 12\. Credit, package, subscription ও payment
>
> 13\. Microservices architecture
>
> 14\. Technology stack
>
> 15\. Database design
>
> 16\. Security, privacy ও data retention
>
> 17\. Performance, reliability ও operational requirements
>
> 18\. MVP delivery plan ও acceptance criteria
>
> 19\. Developer deliverables, ownership ও governance
>
> 20\. Implementation-এর আগে final approval ও open decisions

# **1. Product Overview ও Scope**

## **1.1 Product definition**

Uttor AI একটি multi-tenant SaaS platform। একাধিক কোম্পানি আলাদা workspace তৈরি করে নিজেদের business information, knowledge base, AI instructions, communication channels, leads, CRM এবং automation পরিচালনা করবে। একটি কোম্পানির data, credentials, conversation বা lead অন্য কোম্পানির কাছে প্রকাশ পাবে না।

## **1.2 Product goals**

- একাধিক channel থেকে incoming message গ্রহণ করে কোম্পানির অনুমোদিত তথ্যের ভিত্তিতে AI reply দেওয়া।

- AI উত্তর দিতে না পারলে বা customer চাইলে human team-এর কাছে conversation handoff করা।

- Chat থেকে consent নিয়ে lead সংগ্রহ, assign, follow-up ও conversion tracking করা।

- প্রতিটি কোম্পানিকে একাধিক Knowledge Base, category ও test environment দিয়ে AI response নিয়ন্ত্রণের সুযোগ দেওয়া।

- Credit, subscription, payment, analytics ও employee performance এক জায়গা থেকে পরিচালনা করা।

- একটি নিরাপদ, scalable এবং independently deployable microservices architecture তৈরি করা।

## **1.3 MVP scope - অন্তর্ভুক্ত feature**

| **গুরুত্বপূর্ণ সিদ্ধান্ত:** নিচের সব feature প্রথম MVP-এর scope-এর অংশ। এগুলোকে MVP-এর বাইরে বা ভবিষ্যতের release-এ সরিয়ে দেওয়া যাবে না, product owner লিখিতভাবে scope পরিবর্তন না করলে। |
|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|

| **\#** | **MVP feature**             | **Scope**                                                                                          |
|--------|-----------------------------|----------------------------------------------------------------------------------------------------|
| 1      | Website Chat Widget         | Installable script, appearance settings, live chat, lead capture, handoff.                         |
| 2      | Facebook Messenger          | Page connect, webhook, incoming/outgoing messages, status ও retry.                                 |
| 3      | Instagram Integration       | Business account connection, supported messaging workflow ও permission handling.                   |
| 4      | WhatsApp Integration        | Business account/number connection, approved messaging workflow ও template handling যেখানে প্রযোজ্য। |
| 5      | Facebook Comment Auto-reply | Page post comment event গ্রহণ, policy-compliant reply, duplicate prevention ও moderation controls.  |
| 6      | Advanced Employee Analytics | Employee-wise workload, reply, response time, resolution, lead ও conversion metrics.               |
| 7      | Custom Automation Builder   | Visual trigger-condition-action workflow, branching, delay, testing, versioning ও logs.            |
| 8      | Microservices Architecture  | Service boundaries, independent deployment, inter-service communication ও observability.           |

## **1.4 MVP-এর অন্যান্য বাধ্যতামূলক foundation**

- Super Admin ও Company Dashboard, multi-tenant isolation, roles ও permissions।

- Multiple Knowledge Base, category, source-level status, indexing ও testing environment।

- AI instructions, multilingual response (বাংলা, Banglish, English), human takeover।

- Lead CRM, credit ledger, subscription/billing, audit log, backup ও monitoring।

# **2. User Roles ও Permissions**

| **Role**      | **Permission summary**                                                                                                                     | **সীমাবদ্ধতা**                                                                                                                            |
|---------------|--------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------|
| Super Admin   | Company create/suspend/delete schedule, service enable/disable, package/usage limit, platform health, aggregate usage ও billing oversight। | সাধারণ অবস্থায় customer chat, lead-এর ব্যক্তিগত data বা private content দেখতে পারবে না। Support access হলে explicit approval ও audit লাগবে। |
| Company Admin | নিজ কোম্পানির profile, team, channel, knowledge, AI, CRM, automation, billing, analytics ও privacy settings পরিচালনা।                       | শুধু নিজের company tenant-এর data।                                                                                                         |
| Manager       | Conversation, knowledge, lead, automation ও team workflow পরিচালনা; অনুমোদিত analytics দেখা।                                                | Billing, security, team ownership বা sensitive-data unlock ক্ষমতা configurable।                                                           |
| Sales / Agent | Assigned conversation ও lead দেখা/handle করা, reply, note, follow-up update, status change।                                                | অননুমোদিত lead বা অন্য team member-এর private data access নয়।                                                                              |
| Viewer        | অনুমোদিত dashboard ও report read-only দেখা।                                                                                                 | Create, edit, delete, reply বা export নয়; export আলাদা permission হলে ব্যতিক্রম।                                                           |

Permission backend API এবং database policy-তে enforce করতে হবে। শুধু frontend button hide করে permission enforce হয়েছে বলে ধরা যাবে না। Company Admin চাইলে custom permission group তৈরি করতে পারবে; তবে MVP role template উপরের পাঁচটি role দিয়ে শুরু হবে।

# **3. Super Admin ও Company Dashboard**

## **3.1 Super Admin panel**

| **ID** | **Requirement**                                                                                                                                                  |
|--------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| SA-01  | Company name, admin email ও package দিয়ে company তৈরি; invite link পাঠানো; invited admin নিজে password set করবে।                                                 |
| SA-02  | প্রতি company-তে Website Chat, Messenger, Instagram, WhatsApp, Facebook Comment, CRM, Automation ও Analytics service আলাদাভাবে enable/disable করা যাবে।           |
| SA-03  | Monthly credit limit, message/AI usage, token usage, estimated AI provider cost ও usage alert দেখা যাবে।                                                         |
| SA-04  | Company suspend, reactivate ও deletion schedule করা যাবে। Delete request-এর পর ৩০ দিনের grace period; তারপর approved retention policy অনুযায়ী permanent deletion। |
| SA-05  | Package, credit bonus, credit expiry, subscription status ও payment status পরিচালনা।                                                                             |
| SA-06  | Platform health: worker queue, failed jobs, channel/webhook health, AI provider status ও error rate দেখা।                                                        |
| SA-07  | Super Admin support access default-এ বন্ধ। জরুরি access হলে Company Admin-এর approval, নির্দিষ্ট scope, expiry এবং audit log বাধ্যতামূলক।                              |

## **3.2 Company Dashboard**

| **ID** | **Module**      | **Requirement**                                                                                                             |
|--------|-----------------|-----------------------------------------------------------------------------------------------------------------------------|
| CD-01  | Overview        | Conversations, unique contacts, inbound messages, AI replies, human replies, leads, response time, credit ও channel status। |
| CD-02  | Company profile | Name, logo, address, contact, timezone, business hours, holidays ও public support details।                                  |
| CD-03  | Knowledge       | Multiple Knowledge Base, categories, files/website/text, active/inactive, indexing status, version ও test।                  |
| CD-04  | Offerings       | Product/project name, description, price, images, availability, validity ও category।                                        |
| CD-05  | AI settings     | Bot name, supported languages, tone, instructions, fallback, retrieval options, test chat ও publish।                        |
| CD-06  | Inbox           | Conversation history, channel/date/agent/status filter, search, assignment, takeover ও AI resume।                           |
| CD-07  | Team            | Invite, deactivate, role/permission update, team assignment, working hours ও availability।                                  |
| CD-08  | Channels        | Connect/disconnect, token/permission health, webhook status, test connection ও message statistics।                          |
| CD-09  | Automation      | Workflow create/edit/test/publish/pause, execution logs ও error history।                                                    |
| CD-10  | Analytics       | Channel, AI, CRM, automation ও employee performance reports।                                                                |
| CD-11  | Billing         | Package, credits, subscription, invoice, payment history ও renewal status।                                                  |
| CD-12  | Settings        | Privacy, data retention, notifications, access policy ও audit logs।                                                         |

# **4. Knowledge Base Management**

## **4.1 Multiple Knowledge Base**

প্রতিটি company একাধিক Knowledge Base তৈরি, rename, edit, duplicate, archive, activate ও deactivate করতে পারবে। একটি company-র Knowledge Base অন্য company-র কাছে কখনো দৃশ্যমান হবে না।

| **উদাহরণ Knowledge Base** | **Category**    | **সম্ভাব্য content**                                              |
|---------------------------|-----------------|-----------------------------------------------------------------|
| Product & Services        | Sales / Product | Product details, features, price, availability, service area।   |
| Pricing & Offers          | Pricing         | Current price, discount, package, offer validity, conditions।   |
| Customer Support          | Support         | Troubleshooting, service process, complaint handling, FAQ।      |
| Company Policy            | Policy          | Terms, return/refund, warranty, privacy, eligibility।           |
| Projects / Properties     | Project         | Project name, location, unit/plot availability, specifications। |

## **4.2 Category structure**

- Company Admin/Manager custom category create, rename, archive এবং activate/deactivate করতে পারবে।

- প্রতিটি Knowledge Base একটি primary category-র সঙ্গে যুক্ত থাকবে; প্রয়োজনে একাধিক tag দেওয়া যাবে।

- একটি category-তে একাধিক Knowledge Base এবং একটি Knowledge Base-এ একাধিক source/document থাকতে পারবে।

- Category metadata retrieval-কে guide করবে; category name একা AI answer-এর evidence হিসেবে ব্যবহার করা যাবে না।

## **4.3 Active / Inactive control**

| **Control level** | **Active হলে**                                        | **Inactive হলে**                                                          |
|-------------------|-------------------------------------------------------|---------------------------------------------------------------------------|
| Category          | Category-র অন্তর্ভুক্ত active KB retrieval candidate হবে। | Category-র KB AI retrieval থেকে বাদ থাকবে; dashboard-এ data থাকবে।        |
| Knowledge Base    | KB-এর active sources retrieval-এ ব্যবহার করা যাবে।     | পুরো KB retrieval থেকে বাদ থাকবে; delete হবে না।                           |
| Source / document | Successfully indexed source-এর chunks ব্যবহারযোগ্য হবে। | Source-এর chunks retrieval থেকে বাদ থাকবে; original file ও history থাকবে। |

Inactive করার পর নতুন response generation-এ ঐ content ব্যবহার করা যাবে না। Already running request-এর ক্ষেত্রে worker final send-এর আগে current status re-check করবে। Reactivate করলে source indexed ও published কিনা যাচাই করে তবেই retrieval-এ ফিরবে।

## **4.4 Knowledge source requirements**

- Supported source: plain text, FAQ, PDF, DOCX, website URL এবং dashboard form-based entries। File type, size ও parsing result দেখাতে হবে।

- প্রতিটি source-এর owner, upload/crawl time, version, processing status, last indexed time, error reason ও active status থাকবে।

- Website crawler robots/permission policy মানবে; private/internal IP access block করে SSRF risk কমাতে হবে।

- Parser failure হলে user-friendly error এবং reprocess action থাকবে। Source replace করলে পুরনো published version rollback-এর জন্য রাখা হবে।

- Knowledge source-এ effective date, expiry date, priority এবং language metadata রাখা যাবে।

## **4.5 ভুল উত্তর প্রতিরোধের retrieval rules**

| **গুরুত্বপূর্ণ সীমা:** কোনো AI system-এর zero-error guarantee দেওয়া যায় না। এই requirements-এর লক্ষ্য হলো unsupported answer কমানো, conflict শনাক্ত করা এবং সন্দেহ হলে উত্তর না দিয়ে clarification বা human handoff করা। |
|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|

> 1\. প্রথমে customer intent ও সম্ভাব্য category শনাক্ত করা হবে; category selection একটি routing hint, final truth source নয়।
>
> 2\. প্রাসঙ্গিক active category/KB থেকে semantic + keyword/hybrid retrieval করা হবে। প্রয়োজন হলে একই company-র অন্য active category-তে controlled fallback search হবে।
>
> 3\. Retrieved chunk-এর relevance score, source priority, published version ও effective date যাচাই করতে হবে।
>
> 4\. একই প্রশ্নের জন্য active source-এ পরস্পরবিরোধী তথ্য থাকলে source priority/date rule প্রয়োগ হবে; দ্বন্দ্ব মেটানো না গেলে AI নিশ্চিত উত্তর দেবে না।
>
> 5\. Relevance/confidence threshold-এর নিচে evidence থাকলে AI বলবে যে তথ্যটি নিশ্চিত করতে পারছে না এবং প্রয়োজনে human handoff করবে।
>
> 6\. উত্তরের সঙ্গে source title/reference internally সংরক্ষণ করতে হবে; dashboard-এ Manager চাইলে কোন source থেকে উত্তর এসেছে দেখতে পারবে।
>
> 7\. Prompt injection বা document-এর ভেতরের instruction-কে system instruction হিসেবে মানা যাবে না; retrieved content untrusted data হিসেবে বিবেচিত হবে।

## **4.6 Knowledge priority & conflict policy**

- প্রস্তাবিত priority: Company Admin-approved current policy/source \> current product/price record \> general FAQ \> old/archived information।

- একই priority-তে conflicting current source থাকলে AI কোনো একটি অনুমান করে বেছে নেবে না; clarification বা human handoff করবে।

- Price, availability, legal/policy এবং time-sensitive তথ্যের ক্ষেত্রে source effective date বাধ্যতামূলক করা উচিত।

- একটি source inactive, expired বা unpublished হলে তা answer evidence হতে পারবে না।

# **5. Knowledge Base Testing Environment**

Knowledge Base এবং AI instruction live customer-এর সামনে publish করার আগে আলাদা Testing Environment-এ পরীক্ষা করতে হবে। Dashboard-এ এই module-এর নাম হতে পারে “Knowledge Lab”।

| **ID** | **Requirement**                                                                                                                                                               |
|--------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| KBT-01 | Draft/Test এবং Production/Live environment আলাদা থাকবে। Test environment-এর chat কোনো real customer channel-এ send হবে না।                                                    |
| KBT-02 | Test chat-এ নির্দিষ্ট Knowledge Base, category, source version, AI instruction ও model configuration select করা যাবে।                                                           |
| KBT-03 | AI answer-এর পাশে retrieved source/chunk, relevance score বা internal evidence indicator দেখাতে হবে।                                                                          |
| KBT-04 | Admin নিজে test question লিখতে এবং expected answer/source সহ test case save করতে পারবে।                                                                                       |
| KBT-05 | Test run-এ answer correctness, missing knowledge, conflicting source, unsupported answer ও fallback behavior review করা যাবে।                                                 |
| KBT-06 | Test data ও production customer conversation/lead/analytics আলাদা থাকবে। Test data থেকে real lead তৈরি বা live reply পাঠানো যাবে না।                                          |
| KBT-07 | Test environment-এ আলাদা test credit/usage meter থাকবে; default-এ customer purchased credit থেকে test credit কাটা হবে না। Platform owner আলাদা test quota নির্ধারণ করতে পারবে। |
| KBT-08 | Test pass হলে version preview, approval এবং publish action থাকবে। Publish-এর আগে active source ও instruction snapshot record হবে।                                             |
| KBT-09 | প্রতিটি publish version-এর change history ও rollback option থাকবে।                                                                                                             |
| KBT-10 | Published version বদলালে নতুন incoming message নতুন version পাবে; চলমান conversation-এ version behavior স্পষ্টভাবে log হবে।                                                       |

Minimum test suite: সাধারণ FAQ, বাংলা, Banglish, English, category confusion, conflicting price, inactive source, missing answer, prompt injection, out-of-scope question এবং human handoff scenario।

# **6. AI Chatbot Behavior**

| **ID** | **Requirement**                                                                                                                          |
|--------|------------------------------------------------------------------------------------------------------------------------------------------|
| BOT-01 | AI শুধু সংশ্লিষ্ট company tenant-এর published, active ও অনুমোদিত knowledge থেকে factual answer দেবে।                                          |
| BOT-02 | বাংলা, Banglish ও English input বুঝবে এবং company configuration অনুযায়ী ভাষায় reply দেবে।                                                  |
| BOT-03 | Knowledge evidence না থাকলে বানিয়ে বলবে না; uncertainty জানাবে, clarification চাইবে বা human handoff করবে।                               |
| BOT-04 | কোম্পানির business scope-এর বাইরে request ভদ্রভাবে ফিরিয়ে দেবে।                                                                            |
| BOT-05 | Customer কয়েকটি consecutive message পাঠালে configurable short wait/debounce window-তে message group করে একবারে response তৈরি করতে পারবে। |
| BOT-06 | AI provider/service বন্ধ, timeout বা quota error হলে safe fallback message দেবে এবং team-কে notify করবে।                                  |
| BOT-07 | কোনো confidential secret, API key, অন্য tenant-এর data বা unauthorized customer PII model prompt-এ পাঠানো যাবে না।                        |
| BOT-08 | AI generated reply, source references, provider/model, latency, word count, credit এবং error status log করতে হবে।                        |
| BOT-09 | Company Admin prohibited topics, escalation rules, tone, answer length, lead collection rules ও fallback configure করতে পারবে।           |
| BOT-10 | AI output send করার আগে conversation-এর current AI mode, assignment ও channel permission re-check করতে হবে।                              |

# **7. Conversation Inbox, Human Takeover ও AI Pause/Resume**

## **7.1 Conversation states**

| **Mode**           | **Behavior**                                                                                                      | **Dashboard action**         |
|--------------------|-------------------------------------------------------------------------------------------------------------------|------------------------------|
| AI ACTIVE / AUTO   | নতুন customer message এলে AI স্বয়ংক্রিয় reply তৈরি ও পাঠাবে; policy, credit ও confidence rules প্রযোজ্য।               | “Take over” বা “Pause AI”    |
| HUMAN TAKEOVER     | শুধু এই conversation-এ AI reply বন্ধ থাকবে। Agent নিজে message পাঠাবে; incoming message history ও notification চলবে। | “Resume AI”                  |
| AI PAUSED BY ADMIN | Company Admin সাময়িকভাবে নির্দিষ্ট conversation বা সব conversation-এ AI বন্ধ করতে পারবে।                             | Authorized admin “Enable AI” |
| TEST MODE          | শুধু Knowledge Lab-এ simulation; কোনো live send নয়।                                                                 | Test session control         |

## **7.2 Human takeover workflow**

> 1\. Agent conversation খুলে “Take over / Pause AI” চাপলে conversation mode HUMAN হবে।
>
> 2\. একই সময়ে AI worker reply তৈরি করে থাকলে final send-এর আগে mode পুনরায় যাচাই করবে; HUMAN হলে pending AI response cancel/discard হবে।
>
> 3\. Agent reply দিলে সেটি Human reply হিসেবে সংরক্ষিত হবে; AI credit কাটবে না।
>
> 4\. Agent যখন বিরতি নেবে বা আবার AI-কে দায়িত্ব দিতে চাইবে, “Resume AI” চাপবে। এরপর নতুন incoming message থেকে AI reply দিতে পারবে।
>
> 5\. AI Resume করলে পুরনো unread message-এ স্বয়ংক্রিয়ভাবে retroactive reply যাবে না; প্রয়োজন হলে Agent “Generate suggested reply” আলাদাভাবে ব্যবহার করতে পারবে।
>
> 6\. Conversation mode কে কখন পরিবর্তন করেছে, সময়, reason এবং assignment audit history-তে থাকবে।

## **7.3 Working hours, break ও availability**

- Company timezone, working hours (প্রস্তাবিত example: সকাল ৯টা–সন্ধ্যা ৬টা), weekly off-day, holidays ও special hours configure করতে পারবে।

- Agent নিজের status Available, Busy বা On Break করতে পারবে। On Break হলে নতুন conversation assignment বন্ধ থাকবে; তবে যেসব conversation AI ACTIVE অবস্থায় আছে সেগুলোতে AI কাজ চালিয়ে যাবে।

- Agent break-এ গেলে AI স্বয়ংক্রিয়ভাবে global pause হবে না। Agent কোনো নির্দিষ্ট conversation takeover না করলে AI reply চলবে।

- Agent “Take over” করলে কেবল সেই conversation-এ AI pause হবে; অন্য conversation-এ AI চলবে।

- Business hours-এর বাইরে AI default-এ customer support চালিয়ে যাবে এবং প্রয়োজনে next business hours-এ human follow-up-এর expectation জানাবে।

- Company Admin চাইলে after-hours automation, auto-assignment, escalation এবং human availability rules configure করতে পারবে।

## **7.4 Inbox capabilities**

- Channel, date range, contact, lead status, assigned agent, AI/Human mode, unread, priority ও tag দিয়ে filter/search।

- Conversation assign/unassign, transfer, internal note, tag, priority, close/reopen এবং activity history।

- Agent typing/online status ও real-time message update (permission অনুযায়ী)।

- একই conversation-এ simultaneous agent conflict প্রতিরোধে assignment lock বা clear ownership indicator।

# **8. Channel Integrations**

## **8.1 Website chat widget**

| **ID** | **Requirement**                                                                                                                                            |
|--------|------------------------------------------------------------------------------------------------------------------------------------------------------------|
| WG-01  | একটি company-specific embed script tag দিয়ে customer website-এ widget install করা যাবে।                                                                    |
| WG-02  | Logo, color, position, welcome text, launcher icon, language, opening hours ও lead form dashboard থেকে configure করা যাবে।                                 |
| WG-03  | Responsive; mobile ও desktop-এ কাজ করবে; host website CSS/JS-এর সঙ্গে সংঘর্ষ কমাতে Shadow DOM ব্যবহার।                                                        |
| WG-04  | Allowed domain list, visitor/session ID, IP-based rate limit, abuse protection ও origin validation থাকবে। Domain allowlist একমাত্র security control হবে না। |
| WG-05  | Widget connection status, test preview, uninstall/revoke এবং versioned configuration থাকবে।                                                                |
| WG-06  | Customer consent/notice এবং privacy policy link দেখানোর configurable option থাকবে।                                                                         |

## **8.2 Facebook Messenger**

- Meta OAuth flow দিয়ে Page connect/disconnect, permission status, token encryption ও expiry/refresh handling।

- Webhook signature যাচাই, idempotent event processing, incoming message save, AI response, human reply এবং delivery status tracking।

- Platform messaging policy, allowed window, template/permission requirements ও App Review-এর বর্তমান নিয়ম integration-এর সময় যাচাই করতে হবে।

- Webhook retry, dead-letter handling, failed message retry, Page health alert এবং duplicate event protection।

## **8.3 Instagram integration**

- Company-র eligible Instagram professional/business account connect ও disconnect করা যাবে।

- ব্যবহারযোগ্য Meta permission ও account type যাচাই করে inbound message, outbound reply, conversation mapping ও status sync করতে হবে।

- Connection health, token lifecycle, webhook verification, retry, permission error ও App Review readiness থাকতে হবে।

- যে feature platform policy বা permission দ্বারা সমর্থিত নয়, সেটি UI-তে enabled দেখানো যাবে না।

## **8.4 WhatsApp integration**

- WhatsApp Business Platform account/number connect, verification/permission state ও disconnect management।

- Inbound/outbound message, supported media, delivery/read status এবং conversation mapping।

- Applicable template approval, allowed customer messaging window, quality/rate limits ও business policy enforce করতে হবে।

- Webhook event idempotency, retry, failed delivery, token/credential health ও connection alerts।

## **8.5 Facebook comment auto-reply**

- Connected Page-এর supported post comment event গ্রহণ, save এবং automation/AI policy অনুযায়ী reply করা।

- প্রতিটি comment event-এর duplicate prevention, comment/post reference, reply status ও failure reason রাখতে হবে।

- Keyword, intent, moderation rule, prohibited phrase, escalation এবং per-post/page enable/disable controls থাকবে।

- Platform policy, permission ও rate limits মানতে হবে; spam বা repeated reply প্রতিরোধ করতে হবে।

## **8.6 Shared channel requirements**

- প্রতিটি channel connection-এর credential আলাদা encrypted storage-এ থাকবে এবং access log হবে।

- প্রতিটি inbound/outbound event channel, company, contact, conversation ও provider message ID-এর সঙ্গে map হবে।

- Channel-wise message count, success, failure, latency, rate limit ও last healthy timestamp dashboard-এ দেখা যাবে।

- Channel disconnected বা permission revoked হলে Admin notification এবং reconnect flow থাকবে।

# **9. Lead Management ও CRM**

| **ID** | **Requirement**                                                                                                       |
|--------|-----------------------------------------------------------------------------------------------------------------------|
| CRM-01 | Chat থেকে customer consent নিয়ে configurable field যেমন name, phone, email, company, requirement সংগ্রহ।               |
| CRM-02 | Pipeline: New, Contacted, Qualified, Won, Lost; Company Admin custom stage add/rename করতে পারবে।                     |
| CRM-03 | Lead source/channel, campaign/referrer, created date, owner, priority, tags ও custom fields সংরক্ষণ।                   |
| CRM-04 | Lead assign/reassign, internal note, follow-up date/time, reminder ও complete action।                                 |
| CRM-05 | Activity timeline: status change, assignment, message, note, call/follow-up, export ও important action।               |
| CRM-06 | Duplicate detection: normalized phone/email; duplicate হলে merge suggestion বা warning।                               |
| CRM-07 | Lead import/export CSV; role permission, field mapping, validation ও export audit বাধ্যতামূলক।                          |
| CRM-08 | Lost reason, conversion date, estimated value ও won value (optional) রাখা যাবে।                                       |
| CRM-09 | Lead ব্যক্তিগত data masked by default; authorized permission এবং temporary unlock workflow ছাড়া full data দেখা যাবে না। |
| CRM-10 | Lead retention/deletion এবং customer data export/deletion request support করতে হবে।                                   |

# **10. Custom Automation Builder**

MVP-তেই visual workflow builder থাকবে। Admin/Manager trigger, condition ও action node যুক্ত করে automation তৈরি, test, publish, pause ও version manage করতে পারবে।

## **10.1 Workflow structure**

- Trigger -\> Conditions/Branches -\> Actions -\> Wait/Delay -\> Next action/End; visual node-and-connector editor।

- Workflow Draft, Testing, Published, Paused, Archived state support করবে।

- প্রতিটি workflow-এর owner, version, trigger, execution count, last run, status ও error log থাকবে।

## **10.2 Supported triggers**

- New conversation/message, new lead, lead stage changed, tag added/removed।

- Channel-specific event: Messenger/Instagram/WhatsApp inbound message; supported Facebook comment event।

- Keyword/intent/category match, no-response timeout, business-hours start/end এবং scheduled time।

## **10.3 Supported conditions**

- Channel, language, assigned agent/team, conversation mode, business hours, lead stage, tags ও custom field।

- Knowledge category, AI confidence band, sentiment/intent classification (classification uncertain হলে human review)।

- Execution count, previous action result ও elapsed time।

## **10.4 Supported actions**

- Assign conversation/lead to agent or team; set priority; add/remove tag।

- Create/update lead; update pipeline stage; schedule follow-up; add internal note।

- Send approved canned response; invoke AI response under current knowledge, credit and channel rules।

- Pause AI / Resume AI where permission and current conversation state allow; notify agent/team/admin।

- Wait/delay, branch, end workflow এবং webhook/API action only where explicitly allowlisted and secured।

## **10.5 Automation safety & testing**

- Publish-এর আগে test/simulation mode; test mode live customer message বা external action পাঠাবে না।

- Loop/cycle detection, maximum execution depth, rate limit, timeout, retry cap এবং duplicate trigger protection।

- Workflow versioning, rollback, execution trace, input/output audit ও failed run replay (permission-gated)।

- একটি automation একই event বারবার process করে duplicate message বা credit charge তৈরি করতে পারবে না।

- AI action ব্যবহার করলে word-based credit rule প্রযোজ্য হবে; static approved template send-এ AI credit কাটবে না।

# **11. Analytics ও Employee Performance Dashboard**

## **11.1 Overview metrics**

| **Metric**                  | **সংজ্ঞা**                                                             |
|-----------------------------|-----------------------------------------------------------------------|
| Unique customers / contacts | নির্বাচিত সময়ে message পাঠানো distinct customer/contact সংখ্যা।         |
| New contacts                | নির্বাচিত সময়ে প্রথমবার তৈরি হওয়া contact সংখ্যা।                        |
| Conversations               | নতুন ও মোট conversation সংখ্যা; open/closed আলাদা।                      |
| Inbound messages            | Customer থেকে আসা মোট message সংখ্যা; channel অনুযায়ী breakdown।        |
| AI replies                  | AI দ্বারা সফলভাবে পাঠানো logical reply সংখ্যা।                          |
| Human replies               | Agent/employee দ্বারা পাঠানো reply সংখ্যা।                              |
| Total outbound replies      | AI + human reply; system notification আলাদা করে দেখাতে হবে।           |
| Unanswered / pending        | যেসব incoming message এখনো reply পায়নি বা SLA অতিক্রম করেছে।           |
| Leads created               | Chat/channel থেকে তৈরি unique lead সংখ্যা।                             |
| Lead conversion rate        | Won lead / eligible lead; formula dashboard-এ দৃশ্যমান।                 |
| Average first response time | Incoming message থেকে প্রথম meaningful reply পর্যন্ত সময়।                |
| AI handoff rate             | যেসব conversation human takeover পেয়েছে / eligible AI conversations।  |
| Credit usage                | AI-generated outgoing reply-এর word count, credit consumed ও balance। |

## **11.2 Channel analytics**

- Website, Messenger, Instagram, WhatsApp ও Facebook Comment অনুযায়ী inbound, outbound, unique contacts, conversation, delivery success/failure।

- প্রতিটি channel-এর AI reply vs human reply এবং lead creation/conversion।

- Channel connection health, webhook error, average response latency ও platform rate-limit event।

## **11.3 AI quality analytics**

- AI response count, successful delivery, fallback count, low-confidence answer, unanswered question ও human handoff।

- Knowledge source usage: কোন KB/category/source থেকে কত answer support পেয়েছে।

- Customer feedback: helpful/not helpful, reported answer, repeated question ও missing knowledge candidate।

- AI provider/model-wise latency, input/output token usage, estimated cost এবং word-credit usage।

## **11.4 Advanced employee performance analytics**

| **Metric**                | **কী দেখাবে**                                                                         |
|---------------------------|---------------------------------------------------------------------------------------|
| Assigned conversations    | নির্বাচিত সময়ে employee-কে assign হওয়া conversation।                                   |
| Handled conversations     | Employee বাস্তবে reply/action দিয়ে handle করেছে এমন conversation।                      |
| Human replies sent        | Employee-র পাঠানো successful reply সংখ্যা; AI reply থেকে আলাদা।                        |
| First response time       | Employee assignment/mention-এর পর employee-র প্রথম reply পর্যন্ত সময়।                    |
| Average response time     | Employee reply latency; bot wait/after-hours সময় কীভাবে বাদ হবে তা formula-তে define। |
| Resolution time           | Conversation open থেকে resolved/closed হওয়া পর্যন্ত elapsed time।                       |
| SLA compliance            | Configured response target-এর মধ্যে reply দেওয়া conversation-এর হার।                   |
| Lead follow-up completion | Due follow-up-এর মধ্যে completed follow-up percentage।                                 |
| Lead conversion           | Employee-owned lead-এর Won সংখ্যা ও conversion rate।                                   |
| Open backlog              | Employee/team-এর unresolved বা overdue conversation/lead।                             |
| Workload distribution     | Agent-wise active conversation, lead ও pending work-এর তুলনা।                          |

Employee report-এ AI message কখনো employee reply হিসেবে গণ্য হবে না। Metrics date range, channel, team, agent ও status filter করা যাবে। Team-level ও individual-level report role permission অনুযায়ী দেখাতে হবে।

## **11.5 Analytics filters, export ও integrity**

- Date range, timezone, channel, agent, team, campaign, lead stage, KB category ও automation filter।

- CSV export permission-controlled হবে এবং audit log-এ থাকবে।

- Test chat, duplicate webhook, failed delivery ও system-generated notification production analytics থেকে বাদ থাকবে।

- Metric-এর formula, timezone এবং date boundary dashboard-এ documented থাকবে।

# **12. Credit, Package, Subscription ও Payment**

## **12.1 Word-based credit calculation**

| **নির্ধারিত billing rule:** প্রতি ১০০টি billable AI output word = ১ credit। Credit সবসময় পূর্ণসংখ্যায় কাটা হবে এবং আংশিক ১০০-word block পরের পূর্ণ credit-এ round up হবে। |
|--------------------------------------------------------------------------------------------------------------------------------------------------------------------|

| **AI final reply word count** | **Credit charge** | **উদাহরণ**                          |
|-------------------------------|-------------------|-------------------------------------|
| 0 word                        | 0 credit          | কোনো text response নেই।             |
| 1-100 words                   | 1 credit          | ৩২ বা ১০০ শব্দের reply = ১ credit।   |
| 101-200 words                 | 2 credits         | ১০১ বা ১৯৯ শব্দের reply = ২ credits। |
| 201-300 words                 | 3 credits         | ২২৫ শব্দের reply = ৩ credits।        |
| 301-400 words                 | 4 credits         | ৪০০ শব্দের reply = ৪ credits।        |

Formula: credits = ceil(billable_word_count / 100)। ১০০-এর গুণিতক হলে ঠিক সেই অনুপাতে credit কাটবে; ১০০-এর বেশি যেকোনো partial block পরের credit হিসেবে গণ্য হবে।

## **12.2 Word counting definition**

- শুধু AI-এর final outgoing reply-এর text count হবে; customer-এর incoming message, system prompt, retrieved Knowledge Base, hidden reasoning বা internal tool call count হবে না।

- বাংলা, Banglish ও English-এর ক্ষেত্রে whitespace-separated text token-কে word হিসেবে গণনা করা হবে; punctuation-only token ও emoji-only token count হবে না।

- যে token-এ অন্তত একটি letter বা digit আছে সেটি ১ word; hyphenated word ও URL whitespace ছাড়া এক token হলে ১ word।

- একই logical AI reply একাধিক message segment-এ পাঠানো হলে segment-গুলোর word count যোগ করে একবার credit calculate হবে। আলাদা নতুন AI response আলাদা billable event।

- AI-generated reply সফলভাবে channel-এ delivered/accepted হলে credit finalize হবে। Provider error, cancel-before-send বা delivery failure হলে charge হবে না বা একই transaction-এ refund হবে।

- Internal retry একই reply-এর জন্য duplicate charge তৈরি করবে না; idempotency key ও usage ledger দিয়ে double deduction প্রতিরোধ করতে হবে।

- Human agent-এর reply, customer message, canned static template এবং Knowledge Lab test chat customer credit কাটবে না। AI-generated automation reply হলে একই word-credit rule প্রযোজ্য হবে।

## **12.3 Package proposal**

| **Package price (প্রস্তাবিত)** | **Included credits** | **সম্ভাব্য billable AI words** |
|------------------------------|----------------------|------------------------------|
| ৳1,000                       | 1,000 credits        | সর্বোচ্চ 100,000 words         |
| ৳2,500                       | 3,000 credits        | সর্বোচ্চ 300,000 words         |
| ৳5,000                       | 7,000 credits        | সর্বোচ্চ 700,000 words         |

উপরের package ও price Draft v1 থেকে রাখা হয়েছে; এগুলো final commercial pricing নয়। Tax/VAT, payment gateway charge, AI provider cost ও support cost হিসাব করে product owner চূড়ান্ত করবে।

## **12.4 Credit balance & ledger**

- প্রতিটি credit add, purchase, consume, refund, expire বা manual adjustment immutable credit ledger-এ থাকবে: company, transaction type, amount, timestamp, actor, reason, reference ID ও balance snapshot।

- Credit consume order: প্রথমে চলতি package-এর credit, পরে custom/admin-granted credit। Custom credit-এর expiry admin configure করতে পারবে; default-এ expiry না থাকলে থাকবে।

- Package credit billing period শেষে expire হবে; unused package credit rollover হবে না, যদি package terms-এ আলাদা করে না বলা হয়।

- Credit threshold alert configurable হবে (প্রস্তাবিত: ২০%, ১০%, ৫% remaining)। Credit শেষ হলে AI auto-reply বন্ধ হবে; Human reply চলবে।

- Insufficient credit হলে AI fallback message এবং Admin notification হবে; negative balance তৈরি করা যাবে না।

## **12.5 Subscription & payment**

- Monthly subscription, plan activation, upgrade/downgrade, renewal, expiry, cancellation ও grace period support।

- Payment history, invoice/receipt, payment status, failed payment notification, manual payment approval ও refund/adjustment record।

- প্রথম release-এ manual payment approval support রাখা যাবে; payment gateway provider নির্বাচন হলে bKash/Nagad/card gateway adapter যোগ করা যাবে।

- Payment webhook idempotent হবে; repeated payment notification duplicate credit বা invoice তৈরি করতে পারবে না।

- Subscription expired/failed হলে configurable grace period শেষে paid services suspend হবে; Company data read-only retention policy অনুযায়ী থাকবে।

# **13. Microservices Architecture**

| **Architecture decision:** MVP থেকেই microservices architecture ব্যবহার করা হবে। Service boundary, independent deployment, event-driven communication, service-owned data এবং observability শুরু থেকেই design করতে হবে। |
|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|

## **13.1 Proposed services**

| **Service**                 | **Responsibility**                                                                                                       |
|-----------------------------|--------------------------------------------------------------------------------------------------------------------------|
| API Gateway / BFF           | Client API entry point, routing, request validation, rate limit, authentication context ও API versioning।                |
| Identity & Tenant Service   | User, session, company membership, role/permission, tenant context ও invite lifecycle।                                   |
| Company & Billing Service   | Company profile, service entitlements, packages, subscriptions, invoice, payment ও credit ledger।                        |
| Channel Integration Service | Website widget gateway, Meta/Instagram/WhatsApp connectors, webhook verify, send/receive ও delivery status।              |
| Conversation Service        | Contacts, conversations, messages, assignment, AI mode, takeover, real-time events ও history।                            |
| Knowledge Service           | Source upload/crawl, parse, chunk, embedding, index, version, active status, retrieval ও Knowledge Lab।                  |
| AI Orchestration Service    | Prompt assembly, retrieval coordination, provider adapter, language handling, confidence/fallback ও response generation। |
| CRM Service                 | Lead, pipeline, assignment, activity, duplicate detection, follow-up ও conversion।                                       |
| Automation Service          | Workflow builder API, trigger evaluation, conditions, action runner, schedule, version ও execution logs।                 |
| Analytics Service           | Event aggregation, dashboard metrics, employee performance report ও export।                                              |
| Notification Service        | In-app/email notification, reminders, channel/credit/worker alerts।                                                      |

## **13.2 Event/message flow**

> 1\. Channel Integration Service webhook/widget event গ্রহণ করে signature/origin যাচাই করবে এবং duplicate event filter করবে।
>
> 2\. Event company ও conversation context যাচাই করে Conversation Service-এ message record হবে।
>
> 3\. Conversation Service event bus-এ message.received event publish করবে; AI mode HUMAN/PAUSED হলে AI response job create হবে না।
>
> 4\. AI Orchestration Service Knowledge Service-এর retrieval API ব্যবহার করে সংশ্লিষ্ট company-র active, published knowledge আনবে।
>
> 5\. AI provider থেকে final response তৈরি হলে word count ও projected credit calculate হবে; current conversation mode, balance ও channel permission re-check হবে।
>
> 6\. Channel Integration Service response পাঠাবে; successful delivery event এলে Usage/Billing ledger-এ idempotent credit deduction finalize হবে।
>
> 7\. Conversation, CRM, Automation, Notification ও Analytics Service প্রয়োজনীয় event consume করবে; failed job retry ও dead-letter queue-তে যাবে।

## **13.3 Service communication & deployment**

- Client-facing synchronous request API Gateway-এর মাধ্যমে; internal query প্রয়োজন অনুযায়ী authenticated REST/gRPC।

- Asynchronous domain event-এর জন্য event broker (প্রস্তাবিত: NATS বা RabbitMQ); background job ও retry-এর জন্য Redis + BullMQ।

- MVP-তে Docker container-এ services independently deploy করা যাবে; Kubernetes বাধ্যতামূলক নয়।

- প্রতি service নিজস্ব data/schema ownership রাখবে; অন্য service-এর table সরাসরি query করবে না। Inter-service data দরকার হলে API বা event ব্যবহার করবে।

- প্রথমে একটি managed PostgreSQL cluster-এ service-owned schema/database এবং পৃথক DB role ব্যবহার করা যেতে পারে; future scale-এ আলাদা database-এ split করা যাবে।

- Cross-service event reliability-এর জন্য transactional outbox/inbox pattern, idempotency ও retry policy ব্যবহার করতে হবে।

# **14. Technology Stack**

| **Layer**         | **Technology / proposal**                                | **Notes**                                                                                   |
|-------------------|----------------------------------------------------------|---------------------------------------------------------------------------------------------|
| Language          | TypeScript                                               | Frontend, backend ও shared API contracts।                                                   |
| Dashboard         | Next.js, Tailwind CSS, shadcn/ui                         | Company ও Super Admin dashboard।                                                            |
| Backend services  | NestJS                                                   | Domain-based independently deployable microservices।                                        |
| API documentation | OpenAPI / Swagger                                        | Versioned API contract ও developer handover।                                                |
| Database          | PostgreSQL + Drizzle ORM                                 | Relational data; service-owned schemas/roles।                                               |
| Vector search     | pgvector                                                 | Knowledge retrieval; hybrid search strategy evaluate করতে হবে।                              |
| Cache / jobs      | Redis + BullMQ                                           | Background processing, retry, rate limit, cache।                                            |
| Event broker      | NATS বা RabbitMQ                                         | Service-to-service domain events; final choice architecture approval-এ।                     |
| Real-time         | Socket.IO / WebSocket                                    | Inbox message, assignment ও status update।                                                  |
| Widget            | Preact + Vite + Shadow DOM                               | Lightweight embeddable widget।                                                              |
| Authentication    | Better Auth + secure session                             | Argon2id password hashing; session hardening।                                               |
| File storage      | Cloudflare R2                                            | Private object storage, signed URL, lifecycle rules।                                        |
| AI                | Provider adapter: Gemini/OpenAI/other supported provider | Exact model ID, pricing, context window ও production terms implementation-এর আগে যাচাই হবে। |
| Embedding         | Bengali/Banglish-tested embedding model                  | বাংলা, Banglish ও English retrieval benchmark পাস করতে হবে।                                 |
| Deployment        | Docker, VPS/Cloud platform, Cloudflare, GitHub Actions   | Service-by-service CI/CD ও secrets management।                                              |
| Monitoring        | Sentry, structured logs, OpenTelemetry, uptime alert     | Trace, metrics, errors ও queue health।                                                      |

# **15. Database Design - Core Entities**

Database schema developer design-এর সময় ERD হিসেবে অনুমোদন করতে হবে। নিচের তালিকা logical entity guide; final normalization, indexes, foreign key, partition ও retention implementation design-এ নির্ধারিত হবে।

| **Domain**        | **Core tables / entities**                                                                                                                        | **Purpose**                                                     |
|-------------------|---------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------|
| Tenant & access   | companies, company_services, users, memberships, roles, permissions, sessions, invites                                                            | Company boundary, identity ও access control।                    |
| Billing           | plans, subscriptions, invoices, payments, credit_ledger, usage_records                                                                            | Package, payment, balance ও usage history।                      |
| Channels          | channels, channel_credentials, webhook_events, channel_messages, delivery_attempts                                                                | Connected channel, secrets ও delivery tracking।                 |
| Knowledge         | knowledge_categories, knowledge_bases, knowledge_sources, knowledge_versions, knowledge_chunks, embeddings, knowledge_jobs, test_cases, test_runs | Multiple KB, indexing, active state, test ও retrieval evidence। |
| AI & conversation | bot_settings, ai_provider_configs, contacts, conversations, messages, conversation_assignments, conversation_events                               | AI behavior, customer chat ও takeover mode।                     |
| CRM               | leads, lead_fields, lead_activities, lead_assignments, followups, lead_tags                                                                       | Lead pipeline ও sales activities।                               |
| Automation        | workflows, workflow_versions, workflow_nodes, workflow_edges, workflow_runs, workflow_logs, scheduled_actions                                     | Visual automation ও execution trace।                            |
| Analytics         | analytics_events, metric_rollups, employee_metric_daily, channel_metric_daily                                                                     | Dashboard/report aggregation।                                   |
| Operations        | notifications, audit_logs, private_access_grants, support_access_grants, outbox_events, dead_letter_jobs                                          | Alerts, governance ও reliable messaging।                        |

Tenant-owned record-এ company_id রাখতে হবে। Platform-level table ব্যতিক্রম হলে তা schema review-এ documented হবে। সব tenant-owned query-তে tenant context verify হবে; database RLS থাকবে।

# **16. Security, Privacy ও Data Retention**

## **16.1 Tenant isolation**

- PostgreSQL Row-Level Security (RLS) enabled থাকবে। Application DB role table owner বা superuser হবে না।

- company_id authenticated session/token context থেকে derive হবে; request body থেকে trusted tenant ID নেওয়া যাবে না।

- Service-to-service call-এ signed/authenticated tenant context যাচাই করতে হবে।

- Automated tests-এ Company A দিয়ে Company B-র data read/write/export চেষ্টা করে deny নিশ্চিত করতে হবে।

## **16.2 Authentication & access**

- Password Argon2id দিয়ে hash; secure reset/invite token one-time ও expiry-bound।

- HttpOnly, Secure, SameSite cookie; login rate limit, session revocation, password change-এ other sessions invalidate।

- Super Admin ও Company Admin-এর জন্য mandatory 2FA; recovery code ও device/session management।

- Backend-এ RBAC/permission check; sensitive action-এ audit trail ও re-authentication প্রয়োজন হতে পারে।

## **16.3 Sensitive data & support access**

- Lead phone/email এবং sensitive chat fields default-এ masked; reveal permission ও business purpose check করতে হবে।

- Company Admin-এর configured passphrase/step-up verification দিয়ে সর্বোচ্চ ৩০ মিনিটের temporary access grant দেওয়া যেতে পারে; passphrase hash করে রাখতে হবে।

- Wrong attempt-এ temporary lockout, admin revoke, expiry এবং unlock audit log বাধ্যতামূলক।

- Super Admin customer private data access default-এ নিষিদ্ধ; support access হলে company approval এবং time/scope restriction।

## **16.4 Encryption & secrets**

- All network traffic HTTPS/TLS; sensitive credentials, channel tokens ও selected PII fields encryption at rest।

- Application-level field encryption-এর জন্য AES-256-GCM; key database ও source code-এর বাইরে KMS/secret manager-এ, rotation procedure সহ।

- API keys, tokens, passwords বা private keys Git repository, frontend bundle বা log-এ থাকবে না।

- এটি end-to-end encryption নয়; AI response তৈরি করতে authorized backend plaintext content process করে। Privacy policy-তে বিষয়টি স্পষ্ট করতে হবে।

## **16.5 Webhook, widget, upload & AI safety**

- Meta webhook signature verify; timestamp/replay protection, idempotency ও request size limit।

- Widget-এ origin/domain allowlist, visitor/session controls, IP/visitor rate limit, abuse detection ও CORS policy।

- Upload file type, file size, malware scan (যেখানে সম্ভব) ও parser sandbox; URL crawler-এ SSRF prevention।

- Prompt injection ধরে design: retrieved document untrusted; tools/actions allowlist, privilege separation, tenant-scoped retrieval।

- Input validation, output escaping, XSS/CSRF protection, CSP, dependency scanning ও security headers।

## **16.6 Backup, deletion & retention**

- প্রতিদিন encrypted backup, production থেকে আলাদা storage/location এবং অন্তত মাসে একবার restore test; critical release-এ অতিরিক্ত backup।

- Company deletion request হলে ৩০ দিনের grace period; cancellation/suspension ও permanent deletion আলাদা state।

- প্রস্তাবিত default: service বন্ধ/contract terminated হলে customer data read-only অবস্থায় ৩০ দিন রাখা; এরপর policy/legal retention অনুযায়ী delete/anonymize।

- Backup copy-তে deletion propagation ও backup expiry timeframe privacy policy-তে উল্লেখ করতে হবে।

- Customer data export ও deletion request, privacy policy, terms ও channel-specific platform privacy/deletion requirements support করতে হবে।

# **17. Performance, Reliability ও Operational Requirements**

| **Area**            | **Target / requirement**                                                                                                                  |
|---------------------|-------------------------------------------------------------------------------------------------------------------------------------------|
| API latency         | সাধারণ API request-এর p95 response time 500 ms-এর মধ্যে; AI generation ও long-running processing আলাদা।                                    |
| AI response latency | সাধারণ ক্ষেত্রে 10 সেকেন্ডের মধ্যে response; latency target model/provider ও channel-এর ওপর নির্ভরশীল এবং dashboard-এ percentile report থাকবে। |
| Availability        | প্রাথমিক target 99.5% monthly uptime; planned maintenance ও external provider outage আলাদা report।                                         |
| Scalability         | Queue worker horizontal scale; channel, AI, indexing ও analytics load পৃথকভাবে scale করা যাবে।                                             |
| Retry & recovery    | Transient error retry with exponential backoff; max retry, dead-letter queue ও replay control।                                            |
| Observability       | Structured logs, distributed trace, metrics, Sentry alert, uptime check ও queue lag monitoring।                                           |
| Responsive UI       | Dashboard mobile/tablet/desktop-এ ব্যবহারযোগ্য; critical inbox কাজ mobile-এ accessible।                                                     |
| Accessibility       | Keyboard navigation, readable contrast, form labels, semantic headings ও error feedback।                                                  |
| Data consistency    | Credit ledger, payment, webhook, message delivery ও workflow execution-এ idempotency/transactional consistency।                           |

# **18. MVP Delivery Plan ও Acceptance Criteria**

সব feature MVP-তে থাকবে। নিচের workstream ভাগ development sequencing-এর জন্য; কোনো workstream MVP scope থেকে বাদ নয়। প্রতিটি workstream staging demo ও automated acceptance test পাস করতে হবে।

| **Workstream**          | **Deliverables**                                                                                        | **Acceptance criteria**                                                                                                       |
|-------------------------|---------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------|
| A. Platform foundation  | Identity, tenant, roles, company, super admin, microservice bootstrap, CI/CD, RLS।                      | দুই বা ততোধিক company একে অন্যের data read/write/export করতে পারবে না; service independently deploy হবে।                        |
| B. Knowledge & AI       | Multiple KB, categories, active/inactive, ingestion, vector search, Knowledge Lab, AI provider adapter। | Inactive/unpublished source retrieval-এ আসবে না; missing/conflicting answer-এ AI abstain/handoff করবে; source trace থাকবে।    |
| C. Inbox & channels     | Website widget, Messenger, Instagram, WhatsApp, Facebook comment integration, realtime inbox।           | প্রতিটি channel-এ verified inbound event, outbound reply, duplicate protection, retry/status ও permission error handling pass। |
| D. Human workflow       | Takeover, pause/resume, agent availability, business hours, assignment, notification।                   | Takeover-এর পর ওই conversation-এ AI reply যাবে না; Resume করলে পরবর্তী message AI handle করবে; break-এ অন্য AI chats সচল থাকবে। |
| E. CRM & automation     | Lead capture/pipeline, follow-up, duplicate detection, visual workflow builder, test/publish/logs।      | Lead lifecycle end-to-end কাজ করবে; automation duplicate event বা loop তৈরি করবে না; execution trace থাকবে।                   |
| F. Billing & analytics  | 100-word credit, ledger, packages, subscription/payment, channel/AI/employee analytics।                 | 100/101/200/201 word test cases সঠিক credit কাটবে; human/test/failed reply charge হবে না; report formula মিলবে।               |
| G. Production readiness | Security test, load test, backup restore, monitoring, documentation, privacy review।                    | Critical vulnerability unresolved থাকবে না; restore test ও incident alert pass; API/setup/deploy guide হস্তান্তর হবে।           |

## **18.1 Mandatory credit test cases**

| **Test case**                                     | **Expected result**                                           |
|---------------------------------------------------|---------------------------------------------------------------|
| AI reply = 1 word                                 | 1 credit।                                                     |
| AI reply = 100 words                              | 1 credit।                                                     |
| AI reply = 101 words                              | 2 credits।                                                    |
| AI reply = 200 words                              | 2 credits।                                                    |
| AI reply = 201 words                              | 3 credits।                                                    |
| Human agent reply                                 | 0 AI credit।                                                  |
| Knowledge Lab test reply                          | 0 customer credit; test usage আলাদা।                          |
| AI provider fail / send fail                      | 0 net credit; কোনো partial deduction থাকলে idempotent refund। |
| Same webhook delivered twice                      | একবার process ও একবার credit charge।                          |
| One logical AI reply split into multiple segments | সব segment-এর word count যোগ করে একবার credit হিসাব।          |

## **18.2 Mandatory AI/KB test cases**

- Active KB থেকে সঠিক উত্তর ও source trace পাওয়া।

- Inactive KB/category/source থেকে কোনো answer evidence না আসা।

- একই বিষয় দুই source-এ conflict হলে priority rule বা abstain/handoff।

- বাংলা, Banglish ও English প্রশ্নে retrieval quality test pass।

- Prompt injection, cross-tenant retrieval, unsupported answer ও missing knowledge test pass।

- Human takeover চলাকালে pending AI response cancel; Resume-এর পর নতুন message AI handle।

# **19. Developer Deliverables, Ownership ও Governance**

- সব source code product owner-এর GitHub organization/repository-তে থাকবে; branch protection, PR review ও commit history বজায় রাখতে হবে।

- Server, domain, Cloudflare/R2, Meta apps, AI provider, payment gateway ও production accounts product owner/company-এর ownership-এ থাকবে।

- Development শুরুর আগে UI wireframe/design, service architecture, ERD/database schema, API contract, event schema ও security design অনুমোদন নিতে হবে।

- প্রতিটি workstream/phase শেষে staging demo, test report, known issue list ও acceptance sign-off দিতে হবে।

- OpenAPI/Swagger docs, architecture diagram, ERD, environment variable sample, local setup, deployment, backup/restore ও incident runbook দিতে হবে।

- Tenant isolation, RBAC, webhook, credit idempotency, AI pause/resume, automation loop prevention ও payment event-এর automated tests বাধ্যতামূলক।

- Code ownership, data ownership, confidentiality, third-party license, access revocation ও handover terms লিখিত চুক্তিতে থাকবে।

- Production secret কোনো developer laptop বা public repository-তে রাখা যাবে না; access least-privilege ও revocable হতে হবে।

# **20. Implementation-এর আগে Final Approval Needed**

নিচের বিষয়গুলো development শুরু হওয়ার আগে product owner-এর লিখিত approval নিতে হবে। এগুলো implementation detail; মূল MVP scope পরিবর্তন করে না।

| **Decision**          | **প্রস্তাবিত default / প্রয়োজনীয় সিদ্ধান্ত**                                                                                                |
|-----------------------|----------------------------------------------------------------------------------------------------------------------------------------|
| AI provider/model     | Provider adapter ব্যবহার; সুনির্দিষ্ট model ID, pricing, context, data policy ও production limit যাচাই করে final।                          |
| Embedding model       | বাংলা/Banglish/English benchmark-এর ভিত্তিতে নির্বাচন; Knowledge Lab test-এ pass করতে হবে।                                               |
| Word counting         | এই SRS-এর Unicode-aware whitespace token rule default; ambiguous punctuation/token rule test cases-এ lock করতে হবে।                    |
| Package price         | Draft v1-এর ৳1,000/1,000; ৳2,500/3,000; ৳5,000/7,000 credits প্রস্তাবিত; final pricing approval প্রয়োজন।                                  |
| Payment gateway       | Manual payment approval দিয়ে শুরু করা যেতে পারে; provider credentials ও gateway selection owner confirm করবে।                            |
| Meta/WhatsApp setup   | Business verification, app ownership, required permissions, webhook domains, review submission ও policy checks।                        |
| Automation limits     | প্রতি workflow max nodes, execution timeout, retry limit, delay limit ও monthly run quota নির্ধারণ।                                      |
| Data retention        | ৩০ দিনের post-service grace প্রস্তাবিত; legal/commercial policy ও backup expiry owner approve করবে।                                      |
| Support access        | Company-approved, time-bound, conversation-scoped support access; default disabled।                                                    |
| Infrastructure sizing | Expected company count, monthly messages, simultaneous conversation, file storage ও retention-এর ভিত্তিতে VPS/managed service capacity। |

# **পরিশিষ্ট A: Key Terms**

| **Term**            | **Meaning**                                                                       |
|---------------------|-----------------------------------------------------------------------------------|
| Tenant              | একটি আলাদা company workspace ও তার data boundary।                                 |
| Knowledge Base (KB) | একটি company-র structured knowledge collection, category/source/version সহ।       |
| Source              | PDF, DOCX, text, FAQ, website page বা অন্য knowledge input।                        |
| Chunk               | Retrieval-এর জন্য source থেকে তৈরি ছোট text segment।                               |
| Human Takeover      | একটি নির্দিষ্ট conversation-এ AI reply pause করে human agent-এর control নেওয়া।      |
| AI Resume           | Human mode থেকে ওই conversation-কে আবার AI active mode-এ ফেরানো।                  |
| Billable AI word    | AI-এর final outgoing reply-এর counting rule অনুযায়ী গণনা করা word।                 |
| Credit Ledger       | প্রতিটি credit add/consume/refund/expire transaction-এর immutable history।         |
| Dead Letter Queue   | সর্বোচ্চ retry-এর পরও ব্যর্থ job/event-এর আলাদা storage/queue।                        |
| Idempotency         | একই event/request পুনরায় এলে duplicate side effect না হওয়া।                        |
| RLS                 | Database Row-Level Security; row access policy দিয়ে tenant isolation enforce করা। |

# **পরিশিষ্ট B: Final Scope Confirmation**

| **MVP scope confirmation:** Website widget, Facebook Messenger, Instagram, WhatsApp, Facebook comment auto-reply, advanced employee performance analytics, custom automation builder এবং microservices architecture - সবই Uttor AI-এর প্রথম MVP-তে অন্তর্ভুক্ত। |
|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|

এই SRS v2 developer estimation, architecture review, implementation planning এবং acceptance testing-এর ভিত্তি হিসেবে ব্যবহার করা হবে। কোনো requirement বাদ/পরিবর্তন করতে হলে product owner-এর লিখিত scope change approval প্রয়োজন।