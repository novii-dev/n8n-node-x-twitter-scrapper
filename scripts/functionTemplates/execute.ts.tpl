import { IExecuteFunctions, INodeExecutionData, NodeApiError } from 'n8n-workflow';
import { apiRequest, getResults, pollRunStatus } from './genericFunctions';
import { ACTOR_ID } from '../{{TARGET_CLASS_NAME}}.node';
import { buildActorInput } from '../{{TARGET_CLASS_NAME}}.properties';

export async function runActorApi(
	this: IExecuteFunctions,
	actorId: string,
	input: Record<string, any>,
) {
	return await apiRequest.call(this, {
		method: 'POST',
		uri: `/v2/acts/${actorId}/runs`,
		body: input,
	});
}

function assertRunSucceeded(this: IExecuteFunctions, run: any, items: INodeExecutionData[]) {
	if (run?.status === 'SUCCEEDED' || items.length > 0) return;
	throw new NodeApiError(this.getNode(), {
		message: `Actor run ${run?.id} finished with status ${run?.status}`,
		description: run?.statusMessage ?? `See https://console.apify.com/actors/runs/${run?.id}`,
	});
}

/**
 * Starts the Actor, waits for the run to finish and returns one n8n item per dataset item.
 * A failed or aborted run that still produced items returns those items.
 */
export async function runActor(this: IExecuteFunctions, i: number): Promise<INodeExecutionData[]> {
	const run = await runActorApi.call(this, ACTOR_ID, buildActorInput(this, i));
	if (!run?.data?.id) {
		throw new NodeApiError(this.getNode(), {
			message: `Run ID not found after running the Actor`,
		});
	}

	const finishedRun = await pollRunStatus.call(this, run.data.id);
	const items = await getResults.call(this, run.data.defaultDatasetId);
	assertRunSucceeded.call(this, finishedRun, items);
	return items;
}
