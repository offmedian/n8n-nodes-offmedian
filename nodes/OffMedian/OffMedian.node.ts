import {
	NodeConnectionTypes,
	NodeOperationError,
	type IDataObject,
	type IExecuteFunctions,
	type IHttpRequestOptions,
	type INodeExecutionData,
	type INodePropertyOptions,
	type INodeType,
	type INodeTypeDescription,
} from 'n8n-workflow';

const DEFAULT_BASE_URL = 'https://offmedian.com';

const DOMAIN_OPTIONS: INodePropertyOptions[] = [
	{ name: 'All', value: 'all' },
	{ name: 'AI', value: 'ai' },
	{ name: 'Tech', value: 'tech' },
	{ name: 'Indie', value: 'indie' },
	{ name: 'Growth', value: 'growth' },
	{ name: 'Finance', value: 'finance' },
	{ name: 'Web3', value: 'web3' },
];

const SUB_DOMAIN_OPTIONS: INodePropertyOptions[] = [
	{ name: 'AI: Coding & Agents', value: 'ai-coding' },
	{ name: 'AI: Foundation Models & Reasoning', value: 'ai-models' },
	{ name: 'AI: Open Weights & AI Infra', value: 'ai-open-infra' },
	{ name: 'AI: Multimodal & Robotics', value: 'ai-multimodal' },
	{ name: 'Tech: Web & DevTools', value: 'tech-web-dev' },
	{ name: 'Tech: Cloud, DB & Security', value: 'tech-cloud-db' },
	{ name: 'Tech: Open Source Releases', value: 'tech-oss' },
	{ name: 'Tech: Product, Design & Hardware', value: 'tech-product-design' },
	{ name: 'Indie: SaaS & MRR', value: 'indie-saas-mrr' },
	{ name: 'Indie: Launches & Cold Start', value: 'indie-launch' },
	{ name: 'Indie: Build in Public', value: 'indie-bip' },
	{ name: 'Indie: AI Micro-Apps', value: 'indie-ai-apps' },
	{ name: 'Growth: X Growth & Writing', value: 'growth-x-algo' },
	{ name: 'Growth: SEO & Acquisition', value: 'growth-seo-marketing' },
	{ name: 'Growth: Creator Business', value: 'growth-creator-biz' },
	{ name: 'Growth: Brand & Community', value: 'growth-community' },
	{ name: 'Finance: Macro & Rates', value: 'finance-macro' },
	{ name: 'Finance: Equities & Earnings', value: 'finance-equities' },
	{ name: 'Finance: VC & Fundraising', value: 'finance-vc' },
	{ name: 'Finance: Quant & Trading', value: 'finance-quant' },
	{ name: 'Web3: Bitcoin & L1/L2', value: 'web3-btc-l1' },
	{ name: 'Web3: DeFi & Perps', value: 'web3-defi-perps' },
	{ name: 'Web3: Stablecoins & RWA', value: 'web3-stable-rwa' },
	{ name: 'Web3: Prediction Markets & Crypto×AI', value: 'web3-prediction-ai' },
];

const LANG_OPTIONS: INodePropertyOptions[] = [
	{ name: 'All', value: 'all' },
	{ name: 'English (en)', value: 'en' },
	{ name: 'Chinese (zh)', value: 'zh' },
	{ name: 'Japanese (ja)', value: 'ja' },
	{ name: 'Korean (ko)', value: 'ko' },
];

const WINDOW_OPTIONS: INodePropertyOptions[] = [
	{ name: '24 Hours', value: '24h' },
	{ name: '7 Days', value: '7d' },
	{ name: '30 Days (Pro)', value: '30d' },
];

const ENTITY_KIND_OPTIONS: INodePropertyOptions[] = [
	{ name: 'All', value: 'all' },
	{ name: 'Person', value: 'person' },
	{ name: 'Brand', value: 'brand' },
	{ name: 'Media', value: 'media' },
];

function assignOptionalParams(
	target: IDataObject,
	source: IDataObject,
	keys: readonly string[],
): void {
	for (const key of keys) {
		const value = source[key];
		if (value === undefined || value === null) continue;
		if (typeof value === 'string') {
			const trimmed = value.trim();
			if (trimmed.length > 0) target[key] = trimmed;
			continue;
		}
		if (typeof value === 'boolean') {
			if (value) target[key] = true;
			continue;
		}
		if (typeof value === 'number' && Number.isFinite(value)) {
			target[key] = value;
		}
	}
}

export class OffMedian implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'OffMedian',
		name: 'offmedian',
		icon: 'file:offmedian.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Bilingual X outlier radar, rising topic clusters, 9-dimensional creator profiles, daily digests, perks, opportunities, and AI works via the OffMedian API',
		defaults: {
			name: 'OffMedian',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'offmedianApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Hot Post',
						value: 'hotPosts',
						description: 'Curated high-outlier X posts and self-reply threads',
					},
					{
						name: 'Topics & Trends',
						value: 'topics',
						description: 'Rising topic clusters, domain mindshare, and EN-to-ZH signal lag',
					},
					{
						name: 'Creator',
						value: 'creator',
						description: 'Creator directory search, full profile lookup, and AI brief matching',
					},
					{
						name: 'Daily Digest',
						value: 'daily',
						description: 'Compiled daily bilingual signal digest issues',
					},
					{
						name: 'Perk',
						value: 'perks',
						description: 'Curated and X-extracted AI & developer perks',
					},
					{
						name: 'Opportunity',
						value: 'opportunities',
						description: 'X-sourced hiring, product launch, and grant/funding opportunities',
					},
					{
						name: 'AI Work',
						value: 'works',
						description: 'AI-generated games, images, and videos shared by X creators',
					},
				],
				default: 'hotPosts',
			},
			// Operations per resource
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['hotPosts'] } },
				options: [
					{
						name: 'Get Many',
						value: 'getHotPosts',
						description: 'List high-signal X posts and self-reply threads (GET /api/v1/hot-posts)',
						action: 'Get hot posts',
					},
				],
				default: 'getHotPosts',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['topics'] } },
				options: [
					{
						name: 'Get Topics & Trends',
						value: 'getTopics',
						description:
							'Fetch rising topic clusters, mindshare, and signal lag (GET /api/v1/topics)',
						action: 'Get topics and trends',
					},
				],
				default: 'getTopics',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['creator'] } },
				options: [
					{
						name: 'Search Creators',
						value: 'searchCreators',
						description: 'Search and rank tracked public X creators (GET /api/v1/creators)',
						action: 'Search creators',
					},
					{
						name: 'Get Creator Profile',
						value: 'getCreatorProfile',
						description:
							'Get 9-dimensional tags, EarlyLore portfolio, AI dossier, and top hits (GET /api/v1/creators/{handle})',
						action: 'Get creator profile',
					},
					{
						name: 'Match Creators',
						value: 'matchCreators',
						description:
							'Match tracked X creators from a natural-language brief or domain (POST /api/v1/creators/match)',
						action: 'Match creators by brief',
					},
				],
				default: 'searchCreators',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['daily'] } },
				options: [
					{
						name: 'Get Daily Digest',
						value: 'getDailyDigest',
						description: 'Get compiled daily digest issue by UTC date or latest (GET /api/v1/daily)',
						action: 'Get daily digest',
					},
				],
				default: 'getDailyDigest',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['perks'] } },
				options: [
					{
						name: 'List Perks',
						value: 'listPerks',
						description: 'List curated and X-extracted AI & developer perks (GET /api/v1/perks)',
						action: 'List perks',
					},
				],
				default: 'listPerks',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['opportunities'] } },
				options: [
					{
						name: 'List Opportunities',
						value: 'listOpportunities',
						description:
							'List X-sourced hiring, launch, and grant/funding opportunities (GET /api/v1/opportunities)',
						action: 'List opportunities',
					},
				],
				default: 'listOpportunities',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['works'] } },
				options: [
					{
						name: 'List AI Works',
						value: 'listWorks',
						description: 'List AI-generated games, images, and videos (GET /api/v1/works)',
						action: 'List AI works',
					},
				],
				default: 'listWorks',
			},

			// ==================== HOT POSTS ====================
			{
				displayName: 'Window',
				name: 'hotPostsWindow',
				type: 'options',
				options: WINDOW_OPTIONS,
				default: '24h',
				displayOptions: { show: { resource: ['hotPosts'], operation: ['getHotPosts'] } },
				description: '24h or 7d on Free; 30d requires Pro',
			},
			{
				displayName: 'Domain',
				name: 'hotPostsDomain',
				type: 'options',
				options: DOMAIN_OPTIONS,
				default: 'all',
				displayOptions: { show: { resource: ['hotPosts'], operation: ['getHotPosts'] } },
			},
			{
				displayName: 'Sort',
				name: 'hotPostsSort',
				type: 'options',
				options: [
					{ name: 'Hot', value: 'hot' },
					{ name: 'Outlier Multiplier', value: 'outlier' },
					{ name: 'Velocity', value: 'velocity' },
					{ name: 'Bookmark Rate', value: 'bookmarkRate' },
					{ name: 'Latest', value: 'latest' },
				],
				default: 'hot',
				displayOptions: { show: { resource: ['hotPosts'], operation: ['getHotPosts'] } },
			},
			{
				displayName: 'Additional Filters',
				name: 'hotPostsOptions',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: { show: { resource: ['hotPosts'], operation: ['getHotPosts'] } },
				options: [
					{
						displayName: 'Sub-Domain',
						name: 'subDomain',
						type: 'options',
						options: SUB_DOMAIN_OPTIONS,
						default: 'ai-coding',
					},
					{
						displayName: 'Archetype',
						name: 'archetype',
						type: 'options',
						options: [
							{ name: 'Launch Demo', value: 'launch_demo' },
							{ name: 'Playbook Retro', value: 'playbook_retro' },
							{ name: 'Traction Proof', value: 'traction_proof' },
							{ name: 'Deep Teardown', value: 'deep_teardown' },
						],
						default: 'launch_demo',
					},
					{
						displayName: 'Play Tactic',
						name: 'play',
						type: 'options',
						options: [
							{ name: 'Demo Video', value: 'demo_video' },
							{ name: 'Weekend Build', value: 'weekend_build' },
							{ name: 'Vs Incumbent', value: 'vs_incumbent' },
							{ name: 'Free Tool', value: 'free_tool' },
							{ name: 'OSS Drop', value: 'oss_drop' },
							{ name: 'Step by Step', value: 'step_by_step' },
							{ name: 'Before / After', value: 'before_after' },
							{ name: 'Transparent Numbers', value: 'transparent_numbers' },
							{ name: 'Contrarian Data', value: 'contrarian_data' },
							{ name: 'Case Study', value: 'case_study' },
							{ name: 'System Breakdown', value: 'system_breakdown' },
						],
						default: 'demo_video',
					},
					{
						displayName: 'Language',
						name: 'lang',
						type: 'options',
						options: LANG_OPTIONS,
						default: 'all',
					},
					{ displayName: 'Topic Slug', name: 'topic', type: 'string', default: '' },
					{ displayName: 'Product Slug', name: 'product', type: 'string', default: '' },
					{ displayName: 'Search Query (q)', name: 'q', type: 'string', default: '' },
					{ displayName: 'Threads Only', name: 'threadsOnly', type: 'boolean', default: false },
					{ displayName: 'Following Only', name: 'following', type: 'boolean', default: false },
					{
						displayName: 'Limit',
						name: 'limit',
						type: 'number',
						typeOptions: { minValue: 1, maxValue: 100 },
						default: 10,
					},
					{ displayName: 'Cursor', name: 'cursor', type: 'string', default: '' },
				],
			},

			// ==================== TOPICS & TRENDS ====================
			{
				displayName: 'Window',
				name: 'topicsWindow',
				type: 'options',
				options: WINDOW_OPTIONS,
				default: '7d',
				displayOptions: { show: { resource: ['topics'], operation: ['getTopics'] } },
				description: '24h or 7d on Free; 30d requires Pro',
			},
			{
				displayName: 'Domain',
				name: 'topicsDomain',
				type: 'options',
				options: DOMAIN_OPTIONS,
				default: 'all',
				displayOptions: { show: { resource: ['topics'], operation: ['getTopics'] } },
			},
			{
				displayName: 'Additional Filters',
				name: 'topicsOptions',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: { show: { resource: ['topics'], operation: ['getTopics'] } },
				options: [
					{
						displayName: 'Sub-Domain',
						name: 'subDomain',
						type: 'options',
						options: SUB_DOMAIN_OPTIONS,
						default: 'ai-coding',
					},
				],
			},

			// ==================== CREATORS: SEARCH ====================
			{
				displayName: 'Domain',
				name: 'creatorsDomain',
				type: 'options',
				options: DOMAIN_OPTIONS,
				default: 'all',
				displayOptions: { show: { resource: ['creator'], operation: ['searchCreators'] } },
			},
			{
				displayName: 'Sort',
				name: 'creatorsSort',
				type: 'options',
				options: [
					{ name: 'Efficiency', value: 'efficiency' },
					{ name: '7d Growth Rate', value: 'growthRate7d' },
					{ name: '7d Follower Growth', value: 'growth7d' },
					{ name: 'Breakout Hits', value: 'breakoutHits' },
					{ name: 'Median Views', value: 'medianViews' },
					{ name: 'Bookmark Rate', value: 'bookmarkRate' },
					{ name: 'Followers', value: 'followers' },
				],
				default: 'efficiency',
				displayOptions: { show: { resource: ['creator'], operation: ['searchCreators'] } },
			},
			{
				displayName: 'Additional Filters',
				name: 'creatorsOptions',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: { show: { resource: ['creator'], operation: ['searchCreators'] } },
				options: [
					{
						displayName: 'Language',
						name: 'lang',
						type: 'options',
						options: LANG_OPTIONS,
						default: 'all',
					},
					{
						displayName: 'Tier',
						name: 'tier',
						type: 'options',
						options: [
							{ name: 'All', value: 'all' },
							{ name: 'Rising', value: 'rising' },
							{ name: 'Core', value: 'core' },
							{ name: 'Flagship', value: 'flagship' },
							{ name: 'Mega', value: 'mega' },
						],
						default: 'all',
					},
					{
						displayName: 'Entity Kind',
						name: 'entityKind',
						type: 'options',
						options: ENTITY_KIND_OPTIONS,
						default: 'all',
					},
					{ displayName: 'Exclude Mega (1M+)', name: 'excludeMega', type: 'boolean', default: false },
					{
						displayName: 'Lens',
						name: 'lens',
						type: 'options',
						options: [
							{ name: 'All', value: 'all' },
							{ name: 'Breakout', value: 'breakout' },
							{ name: 'Watch New', value: 'watch_new' },
						],
						default: 'all',
					},
					{ displayName: 'Tag', name: 'tag', type: 'string', default: '' },
					{ displayName: 'Tags (comma-separated)', name: 'tags', type: 'string', default: '' },
					{ displayName: 'Role Slug', name: 'role', type: 'string', default: '' },
					{ displayName: 'Has EarlyLore Products', name: 'hasProducts', type: 'boolean', default: false },
					{ displayName: 'Min Followers', name: 'minFollowers', type: 'number', default: 0 },
					{ displayName: 'Max Followers', name: 'maxFollowers', type: 'number', default: 1000000 },
					{
						displayName: 'Active Within Days',
						name: 'activeDays',
						type: 'number',
						typeOptions: { minValue: 1, maxValue: 365 },
						default: 30,
					},
					{ displayName: 'Min 30d Median Views', name: 'minMedianViews', type: 'number', default: 0 },
					{ displayName: 'Has Public Contact', name: 'hasContact', type: 'boolean', default: false },
					{
						displayName: 'Shares External Tools',
						name: 'sharesExternalTools',
						type: 'boolean',
						default: false,
					},
					{ displayName: 'Search Query (q)', name: 'q', type: 'string', default: '' },
					{ displayName: 'Following Only', name: 'following', type: 'boolean', default: false },
					{
						displayName: 'Limit',
						name: 'limit',
						type: 'number',
						typeOptions: { minValue: 1, maxValue: 200 },
						default: 10,
					},
					{ displayName: 'Cursor', name: 'cursor', type: 'string', default: '' },
				],
			},

			// ==================== CREATORS: PROFILE ====================
			{
				displayName: 'Creator Handle',
				name: 'handle',
				type: 'string',
				required: true,
				default: '',
				placeholder: 'levelsio',
				displayOptions: { show: { resource: ['creator'], operation: ['getCreatorProfile'] } },
				description: 'Public X creator handle (with or without leading @)',
			},

			// ==================== CREATORS: MATCH ====================
			{
				displayName: 'Brief Description',
				name: 'description',
				type: 'string',
				typeOptions: { rows: 3 },
				default: '',
				placeholder: 'Indie AI coding tool makers sharing demo videos in English',
				displayOptions: { show: { resource: ['creator'], operation: ['matchCreators'] } },
				description:
					'Natural-language outreach or research brief (1-1200 chars; optional if Mentioned Host is provided)',
			},
			{
				displayName: 'Match Options',
				name: 'matchOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: { show: { resource: ['creator'], operation: ['matchCreators'] } },
				options: [
					{
						displayName: 'Mentioned Host',
						name: 'mentionedHost',
						type: 'string',
						default: '',
						placeholder: 'cursor.com',
					},
					{ displayName: 'Preset ID', name: 'presetId', type: 'string', default: '' },
					{
						displayName: 'Locale',
						name: 'locale',
						type: 'options',
						options: [
							{ name: 'English (en)', value: 'en' },
							{ name: 'Chinese (zh)', value: 'zh' },
						],
						default: 'en',
					},
					{
						displayName: 'Limit',
						name: 'limit',
						type: 'number',
						typeOptions: { minValue: 1, maxValue: 30 },
						default: 18,
					},
					{ displayName: 'Allow LLM Rerank', name: 'allowLlmRerank', type: 'boolean', default: true },
					{
						displayName: 'Override Domain',
						name: 'overrideDomain',
						type: 'options',
						options: DOMAIN_OPTIONS,
						default: 'all',
					},
					{
						displayName: 'Override Language',
						name: 'overrideLang',
						type: 'options',
						options: LANG_OPTIONS,
						default: 'all',
					},
					{
						displayName: 'Override Entity Kind',
						name: 'overrideEntityKind',
						type: 'options',
						options: ENTITY_KIND_OPTIONS,
						default: 'all',
					},
					{ displayName: 'Min Followers', name: 'minFollowers', type: 'number', default: 0 },
					{ displayName: 'Max Followers', name: 'maxFollowers', type: 'number', default: 1000000 },
					{ displayName: 'Active Within Days', name: 'activeDays', type: 'number', default: 30 },
					{ displayName: 'Min Median Views', name: 'minMedianViews', type: 'number', default: 0 },
					{ displayName: 'Has Public Contact', name: 'hasContact', type: 'boolean', default: false },
					{
						displayName: 'Shares External Tools',
						name: 'sharesExternalTools',
						type: 'boolean',
						default: false,
					},
				],
			},

			// ==================== DAILY DIGEST ====================
			{
				displayName: 'Date (UTC)',
				name: 'dailyDate',
				type: 'string',
				default: '',
				placeholder: '2026-12-16',
				displayOptions: { show: { resource: ['daily'], operation: ['getDailyDigest'] } },
				description: 'Optional YYYY-MM-DD UTC date. Leave empty for the latest published issue.',
			},

			// ==================== PERKS ====================
			{
				displayName: 'Category',
				name: 'perksCategory',
				type: 'options',
				options: [
					{ name: 'All', value: 'all' },
					{ name: 'Model Credits', value: 'model_credits' },
					{ name: 'Dev Tools', value: 'dev_tools' },
					{ name: 'Cloud & Infra', value: 'cloud_infra' },
					{ name: 'Creator Tools', value: 'creator_tools' },
					{ name: 'Grants & Hackathons', value: 'grants_hackathons' },
				],
				default: 'all',
				displayOptions: { show: { resource: ['perks'], operation: ['listPerks'] } },
			},
			{
				displayName: 'Additional Filters',
				name: 'perksOptions',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: { show: { resource: ['perks'], operation: ['listPerks'] } },
				options: [
					{
						displayName: 'Origin',
						name: 'origin',
						type: 'options',
						options: [
							{ name: 'All', value: 'all' },
							{ name: 'AI Tweet', value: 'ai_tweet' },
							{ name: 'Curated', value: 'curated' },
							{ name: 'Community', value: 'community' },
						],
						default: 'all',
					},
					{
						displayName: 'Campaign',
						name: 'campaign',
						type: 'options',
						options: [
							{ name: 'All', value: 'all' },
							{ name: 'Black Friday / Cyber Monday (bfcm)', value: 'bfcm' },
						],
						default: 'all',
					},
					{
						displayName: 'Sort',
						name: 'sort',
						type: 'options',
						options: [
							{ name: 'Recommended', value: 'recommended' },
							{ name: 'Latest', value: 'latest' },
							{ name: 'Ending Soon', value: 'ending_soon' },
							{ name: 'Most Helpful', value: 'most_helpful' },
						],
						default: 'recommended',
					},
					{ displayName: 'Has Promo Code', name: 'hasPromo', type: 'boolean', default: false },
					{ displayName: 'Show Expired', name: 'showExpired', type: 'boolean', default: false },
					{ displayName: 'Search Query (q)', name: 'q', type: 'string', default: '' },
					{ displayName: 'Pin Perk Slug', name: 'perk', type: 'string', default: '' },
					{
						displayName: 'Limit',
						name: 'limit',
						type: 'number',
						typeOptions: { minValue: 1, maxValue: 100 },
						default: 15,
					},
					{ displayName: 'Cursor', name: 'cursor', type: 'string', default: '' },
					{
						displayName: 'Include Source Post (Pro+)',
						name: 'includeSourcePost',
						type: 'boolean',
						default: false,
					},
				],
			},

			// ==================== OPPORTUNITIES ====================
			{
				displayName: 'Kind',
				name: 'opportunitiesKind',
				type: 'options',
				options: [
					{ name: 'All', value: 'all' },
					{ name: 'Hiring', value: 'hiring' },
					{ name: 'Launch', value: 'launch' },
					{ name: 'Grant & Funding', value: 'grant_funding' },
				],
				default: 'all',
				displayOptions: { show: { resource: ['opportunities'], operation: ['listOpportunities'] } },
			},
			{
				displayName: 'Domain',
				name: 'opportunitiesDomain',
				type: 'options',
				options: DOMAIN_OPTIONS,
				default: 'all',
				displayOptions: { show: { resource: ['opportunities'], operation: ['listOpportunities'] } },
			},
			{
				displayName: 'Additional Filters',
				name: 'opportunitiesOptions',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: { show: { resource: ['opportunities'], operation: ['listOpportunities'] } },
				options: [
					{
						displayName: 'Sub-Domain',
						name: 'subDomain',
						type: 'options',
						options: SUB_DOMAIN_OPTIONS,
						default: 'ai-coding',
					},
					{
						displayName: 'Region',
						name: 'region',
						type: 'options',
						options: [
							{ name: 'North America', value: 'north_america' },
							{ name: 'Europe', value: 'europe' },
							{ name: 'China', value: 'china' },
							{ name: 'APAC', value: 'apac' },
							{ name: 'Global Remote', value: 'global_remote' },
						],
						default: 'global_remote',
					},
					{ displayName: 'Remote Only', name: 'remoteOnly', type: 'boolean', default: false },
					{
						displayName: 'Has Compensation',
						name: 'hasCompensation',
						type: 'boolean',
						default: false,
					},
					{ displayName: 'Show Expired', name: 'showExpired', type: 'boolean', default: false },
					{ displayName: 'Search Query (q)', name: 'q', type: 'string', default: '' },
					{
						displayName: 'Limit',
						name: 'limit',
						type: 'number',
						typeOptions: { minValue: 1, maxValue: 100 },
						default: 15,
					},
					{ displayName: 'Cursor', name: 'cursor', type: 'string', default: '' },
				],
			},

			// ==================== AI WORKS ====================
			{
				displayName: 'Kind',
				name: 'worksKind',
				type: 'options',
				options: [
					{ name: 'All', value: 'all' },
					{ name: 'Game', value: 'game' },
					{ name: 'Image', value: 'image' },
					{ name: 'Video', value: 'video' },
				],
				default: 'all',
				displayOptions: { show: { resource: ['works'], operation: ['listWorks'] } },
			},
			{
				displayName: 'Sort',
				name: 'worksSort',
				type: 'options',
				options: [
					{ name: 'Hot', value: 'hot' },
					{ name: 'Latest', value: 'latest' },
					{ name: 'Outlier', value: 'outlier' },
					{ name: 'Bookmarks', value: 'bookmarks' },
				],
				default: 'hot',
				displayOptions: { show: { resource: ['works'], operation: ['listWorks'] } },
			},
			{
				displayName: 'Additional Filters',
				name: 'worksOptions',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: { show: { resource: ['works'], operation: ['listWorks'] } },
				options: [
					{
						displayName: 'Language',
						name: 'lang',
						type: 'options',
						options: [
							{ name: 'English (en)', value: 'en' },
							{ name: 'Chinese (zh)', value: 'zh' },
							{ name: 'Japanese (ja)', value: 'ja' },
						],
						default: 'en',
					},
					{
						displayName: 'Role',
						name: 'role',
						type: 'options',
						options: [
							{ name: 'Authored (Maker or Remix)', value: 'authored' },
							{ name: 'Maker', value: 'maker' },
							{ name: 'Remix', value: 'remix' },
							{ name: 'Sharer', value: 'sharer' },
						],
						default: 'authored',
					},
					{ displayName: 'AI Tool / Model', name: 'tool', type: 'string', default: '' },
					{ displayName: 'Search Query (q)', name: 'q', type: 'string', default: '' },
					{ displayName: 'Author Handle', name: 'author', type: 'string', default: '' },
					{ displayName: 'Has Original Prompt', name: 'prompt', type: 'boolean', default: false },
					{ displayName: 'Playable Demo Link', name: 'playable', type: 'boolean', default: false },
					{ displayName: 'Has Reference Media', name: 'ref', type: 'boolean', default: false },
					{
						displayName: 'Page (Pro+ for > 1)',
						name: 'page',
						type: 'number',
						typeOptions: { minValue: 1, maxValue: 10000 },
						default: 1,
					},
					{
						displayName: 'Limit',
						name: 'limit',
						type: 'number',
						typeOptions: { minValue: 1, maxValue: 50 },
						default: 15,
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const credentials = await this.getCredentials('offmedianApi');
		const baseURL = String(credentials.baseUrl || DEFAULT_BASE_URL)
			.trim()
			.replace(/\/+$/u, '');

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;

				let requestOptions: IHttpRequestOptions;

				if (resource === 'hotPosts' && operation === 'getHotPosts') {
					const extra = this.getNodeParameter('hotPostsOptions', i, {}) as IDataObject;
					const qs: IDataObject = {
						window: this.getNodeParameter('hotPostsWindow', i) as string,
						domain: this.getNodeParameter('hotPostsDomain', i) as string,
						sort: this.getNodeParameter('hotPostsSort', i) as string,
					};
					assignOptionalParams(qs, extra, [
						'subDomain',
						'archetype',
						'play',
						'lang',
						'topic',
						'product',
						'q',
						'threadsOnly',
						'following',
						'limit',
						'cursor',
					]);
					requestOptions = { method: 'GET', baseURL, url: '/api/v1/hot-posts', qs, json: true };
				} else if (resource === 'topics' && operation === 'getTopics') {
					const extra = this.getNodeParameter('topicsOptions', i, {}) as IDataObject;
					const qs: IDataObject = {
						window: this.getNodeParameter('topicsWindow', i) as string,
						domain: this.getNodeParameter('topicsDomain', i) as string,
					};
					assignOptionalParams(qs, extra, ['subDomain']);
					requestOptions = { method: 'GET', baseURL, url: '/api/v1/topics', qs, json: true };
				} else if (resource === 'creator' && operation === 'searchCreators') {
					const extra = this.getNodeParameter('creatorsOptions', i, {}) as IDataObject;
					const qs: IDataObject = {
						domain: this.getNodeParameter('creatorsDomain', i) as string,
						sort: this.getNodeParameter('creatorsSort', i) as string,
					};
					assignOptionalParams(qs, extra, [
						'lang',
						'tier',
						'entityKind',
						'excludeMega',
						'lens',
						'tag',
						'tags',
						'role',
						'hasProducts',
						'minFollowers',
						'maxFollowers',
						'activeDays',
						'minMedianViews',
						'hasContact',
						'sharesExternalTools',
						'q',
						'following',
						'limit',
						'cursor',
					]);
					requestOptions = { method: 'GET', baseURL, url: '/api/v1/creators', qs, json: true };
				} else if (resource === 'creator' && operation === 'getCreatorProfile') {
					const rawHandle = (this.getNodeParameter('handle', i) as string)
						.trim()
						.replace(/^@+/u, '');
					if (!rawHandle) {
						throw new NodeOperationError(this.getNode(), 'Creator Handle must not be empty', {
							itemIndex: i,
						});
					}
					requestOptions = {
						method: 'GET',
						baseURL,
						url: `/api/v1/creators/${encodeURIComponent(rawHandle)}`,
						json: true,
					};
				} else if (resource === 'creator' && operation === 'matchCreators') {
					const description = (this.getNodeParameter('description', i, '') as string).trim();
					const extra = this.getNodeParameter('matchOptions', i, {}) as IDataObject;
					const mentionedHost = String(extra.mentionedHost ?? '').trim();
					if (!description && !mentionedHost) {
						throw new NodeOperationError(
							this.getNode(),
							'Provide either Brief Description or Mentioned Host',
							{ itemIndex: i },
						);
					}
					const body: IDataObject = {};
					if (description) body.description = description;
					if (mentionedHost) body.mentionedHost = mentionedHost;
					assignOptionalParams(body, extra, ['presetId', 'locale', 'limit']);
					if (extra.allowLlmRerank === false) {
						body.allowLlmRerank = false;
					}
					const overrides: IDataObject = {};
					if (typeof extra.overrideDomain === 'string' && extra.overrideDomain) {
						overrides.domain = extra.overrideDomain;
					}
					if (typeof extra.overrideLang === 'string' && extra.overrideLang) {
						overrides.lang = extra.overrideLang;
					}
					if (typeof extra.overrideEntityKind === 'string' && extra.overrideEntityKind) {
						overrides.entityKind = extra.overrideEntityKind;
					}
					assignOptionalParams(overrides, extra, [
						'minFollowers',
						'maxFollowers',
						'activeDays',
						'minMedianViews',
						'hasContact',
						'sharesExternalTools',
					]);
					if (Object.keys(overrides).length > 0) {
						body.overrides = overrides;
					}
					requestOptions = {
						method: 'POST',
						baseURL,
						url: '/api/v1/creators/match',
						body,
						json: true,
					};
				} else if (resource === 'daily' && operation === 'getDailyDigest') {
					const dailyDate = (this.getNodeParameter('dailyDate', i, '') as string).trim();
					const qs: IDataObject = {};
					if (dailyDate) qs.date = dailyDate;
					requestOptions = { method: 'GET', baseURL, url: '/api/v1/daily', qs, json: true };
				} else if (resource === 'perks' && operation === 'listPerks') {
					const extra = this.getNodeParameter('perksOptions', i, {}) as IDataObject;
					const qs: IDataObject = {
						category: this.getNodeParameter('perksCategory', i) as string,
					};
					assignOptionalParams(qs, extra, [
						'origin',
						'campaign',
						'sort',
						'hasPromo',
						'showExpired',
						'q',
						'perk',
						'limit',
						'cursor',
						'includeSourcePost',
					]);
					requestOptions = { method: 'GET', baseURL, url: '/api/v1/perks', qs, json: true };
				} else if (resource === 'opportunities' && operation === 'listOpportunities') {
					const extra = this.getNodeParameter('opportunitiesOptions', i, {}) as IDataObject;
					const qs: IDataObject = {
						kind: this.getNodeParameter('opportunitiesKind', i) as string,
						domain: this.getNodeParameter('opportunitiesDomain', i) as string,
					};
					assignOptionalParams(qs, extra, [
						'subDomain',
						'region',
						'remoteOnly',
						'hasCompensation',
						'showExpired',
						'q',
						'limit',
						'cursor',
					]);
					requestOptions = {
						method: 'GET',
						baseURL,
						url: '/api/v1/opportunities',
						qs,
						json: true,
					};
				} else if (resource === 'works' && operation === 'listWorks') {
					const extra = this.getNodeParameter('worksOptions', i, {}) as IDataObject;
					const qs: IDataObject = {
						kind: this.getNodeParameter('worksKind', i) as string,
						sort: this.getNodeParameter('worksSort', i) as string,
					};
					assignOptionalParams(qs, extra, [
						'lang',
						'role',
						'tool',
						'q',
						'author',
						'prompt',
						'playable',
						'ref',
						'page',
						'limit',
					]);
					requestOptions = { method: 'GET', baseURL, url: '/api/v1/works', qs, json: true };
				} else {
					throw new NodeOperationError(
						this.getNode(),
						`Unsupported resource/operation: ${resource}/${operation}`,
						{ itemIndex: i },
					);
				}

				const response = (await this.helpers.httpRequestWithAuthentication.call(
					this,
					'offmedianApi',
					requestOptions,
				)) as IDataObject;

				returnData.push({
					json: response,
					pairedItem: { item: i },
				});
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: {
							error: error instanceof Error ? error.message : String(error),
						},
						pairedItem: { item: i },
					});
					continue;
				}
				throw error;
			}
		}

		return [returnData];
	}
}
