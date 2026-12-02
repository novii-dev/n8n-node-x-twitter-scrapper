import { IExecuteFunctions, INodeProperties, NodeOperationError } from 'n8n-workflow';

// <helper:getFixedCollectionParam>
function getFixedCollectionParam(
	context: IExecuteFunctions,
	paramName: string,
	itemIndex: number,
	optionName: string,
	transformType: 'passthrough' | 'mapValues',
): Record<string, any> {
	const param = context.getNodeParameter(paramName, itemIndex, {}) as { [key: string]: any[] };
	if (!param?.[optionName]?.length) return {};

	let result = param[optionName];
	if (transformType === 'mapValues') {
		result = result.map((item: any) => item.value).filter((value: any) => value !== '');
	}
	return result.length ? { [paramName]: result } : {};
}

// </helper>
// <helper:getJsonParam>
function getJsonParam(context: IExecuteFunctions, paramName: string, itemIndex: number): Record<string, any> {
	try {
		const rawValue = context.getNodeParameter(paramName, itemIndex);
		if (typeof rawValue === 'string' && rawValue.trim() === '') {
			return {};
		}
		return { [paramName]: typeof rawValue === 'string' ? JSON.parse(rawValue) : rawValue };
	} catch (error) {
		throw new NodeOperationError(
			context.getNode(),
			`Invalid JSON in parameter "${paramName}": ${(error as Error).message}`,
			{ itemIndex },
		);
	}
}

// </helper>
// <helper:getOptionalParam>
function getOptionalParam(context: IExecuteFunctions, paramName: string, itemIndex: number): Record<string, any> {
	const value = context.getNodeParameter(paramName, itemIndex);
	return value !== undefined && value !== null && value !== '' ? { [paramName]: value } : {};
}

// </helper>
// <helper:getOptionalNumberParam>
function getOptionalNumberParam(context: IExecuteFunctions, paramName: string, itemIndex: number): Record<string, any> {
	const value = context.getNodeParameter(paramName, itemIndex);
	return typeof value === 'number' && value !== 0 ? { [paramName]: value } : {};
}

// </helper>
export function buildActorInput(context: IExecuteFunctions, itemIndex: number): Record<string, any> {
	return {
{{PARAM_ASSIGNMENTS}}
	};
}

const authenticationProperties: INodeProperties[] = [
	{
		displayName: 'Authentication',
		name: 'authentication',
		type: 'options',
		options: [
			{
				name: 'API Key',
				value: 'apifyApi',
			},
			{
				name: 'OAuth2',
				value: 'apifyOAuth2Api',
			},
		],
		default: 'apifyApi',
		description: 'Choose which authentication method to use',
	},
];

export const actorProperties: INodeProperties[] = {{PROPERTIES_JSON}};

export const properties: INodeProperties[] = [...actorProperties, ...authenticationProperties];
