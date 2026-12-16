import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class OffMedianApi implements ICredentialType {
	name = 'offmedianApi';

	displayName = 'OffMedian API';

	documentationUrl = 'https://offmedian.com/agent';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			required: true,
			placeholder: 'om_live_...',
			description:
				'Your OffMedian Bearer API key (starts with om_live_). Create and manage keys at https://offmedian.com/agent.',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://offmedian.com',
			required: true,
			description: 'Base URL for the OffMedian API (default: https://offmedian.com).',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl || "https://offmedian.com"}}',
			url: '/api/v1/daily',
			method: 'GET',
		},
	};
}
