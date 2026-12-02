// @ts-nocheck
import chalk from 'chalk';
import path from 'path';
import { type ApifyInputField, type ApifyInputSchema } from './types.ts';
import type { INodeProperties } from 'n8n-workflow';
import type { Actor, ApifyClient } from 'apify-client';
import fs from 'fs';


export async function createActorAppSchemaForN8n(client: ApifyClient, actor: Actor) {
	console.log(`🚀 Creating n8n node for ${chalk.blueBright.bold(actor.title)}`);

	// Get default build
	const defaultBuild = actor.defaultRunOptions.build || 'latest';
	if (!actor.taggedBuilds || !actor.taggedBuilds[defaultBuild]) {
		throw new Error(`Build tag ${defaultBuild} not found`);
	}
	const { buildId } = actor.taggedBuilds[defaultBuild];
	if (!buildId) {
		throw new Error(`Build tag ${defaultBuild} does not have build ID`);
	}
	const build = await client.build(buildId).get();
	if (!build) {
		throw new Error(`Build with ID ${buildId} not found`);
	}
	console.log(`${chalk.green('✔')} Found default build ${chalk.greenBright(buildId)}`);

	// Get input schema
	if (!build.actorDefinition || !build.actorDefinition.input) {
		throw new Error('Build does not have actor definition or input schema');
	}
	const inputSchema = build.actorDefinition.input as ApifyInputSchema;
	console.log(`${chalk.green('✔')} Found input schema for the Actor`);

	// Convert input schema into n8n fields
	const n8nFields = convertApifyToN8n(inputSchema);
	console.log(`${chalk.green('✔')} Converted input schema to n8n node properties`);

	return { properties: n8nFields as INodeProperties[], inputSchema };
}

export function convertApifyToN8n(apifySchema: ApifyInputSchema): INodeProperties[] {
    const n8nParameters: INodeProperties[] = [];
    const requiredFields = apifySchema.required || [];

    for (const [key, field] of getVisibleFields(apifySchema)) {
        const typeProps = getPropsForTypeN8n(field);
        const placeholder = getPlaceholder(field, typeProps.type);

        // Only the schema `default` becomes the n8n default for source fields (strings, lists, JSON).
        // `prefill` is an example value, so it is shown as a placeholder and never sent to the Actor.
        const n8nField: INodeProperties = {
            displayName: field.title || key,
            name: key,
            description: field.description || '',
            required: requiredFields.includes(key),
            default: typeProps.type === 'json'
                ? (field.default !== undefined ? JSON.stringify(field.default) : '')
                : field.default ?? '',
            ...(placeholder ? { placeholder } : {}),
            ...typeProps,
        };

        n8nParameters.push(n8nField);
    }

    return n8nParameters;
}

/**
 * Fields shown in the node. Hidden fields and fields in a "Legacy" input section are skipped,
 * unless KEEP_LEGACY_FIELDS=1 (for nodes whose existing workflows may still use them).
 */
function getVisibleFields(apifySchema: ApifyInputSchema): [string, ApifyInputField][] {
    const keepLegacy = process.env.KEEP_LEGACY_FIELDS === '1';
    let section = '';
    const visible: [string, ApifyInputField][] = [];
    for (const [key, field] of Object.entries(apifySchema.properties || {})) {
        section = field.sectionCaption ?? section;
        if (field.editor === 'hidden') continue;
        if (!keepLegacy && /legacy/i.test(section)) continue;
        visible.push([key, field]);
    }
    return visible;
}

/**
 * Number fields without a schema default or prefill are sent only when the user sets them,
 * so an untouched field never overrides the Actor's own behaviour with 0.
 */
export function getOptionalNumberFields(apifySchema: ApifyInputSchema): Set<string> {
    const names = Object.entries(apifySchema.properties || {})
        .filter(([, field]) => ['integer', 'number'].includes(field.type))
        .filter(([, field]) => field.default === undefined && field.prefill === undefined)
        .map(([key]) => key);
    return new Set(names);
}

function getListItemPlaceholder(field: ApifyInputField, key?: string): { placeholder?: string } {
    const first = Array.isArray(field.prefill) ? field.prefill[0] : undefined;
    const value = key && first && typeof first === 'object' ? first[key] : first;
    return typeof value === 'string' ? { placeholder: value } : {};
}

function getPlaceholder(field: ApifyInputField, type: INodeProperties['type']): string | undefined {
    const example = field.prefill ?? field.example;
    if (example === undefined || example === null) return undefined;
    if (type === 'json') return JSON.stringify(example);
    if (type === 'string' && typeof example === 'string') return example;
    return undefined;
}

function getPropsForTypeN8n(field: ApifyInputField): Partial<INodeProperties> & { type: INodeProperties['type'] } {
    switch (field.type) {
        case 'string':
            if (field.editor === 'textarea' || field.editor === 'javascript' || field.editor === 'python') {
                return { type: 'string', typeOptions: { rows: 5 } };
            }
            if (field.editor === 'select' || (field?.enum && Array.isArray(field?.enum))) {
                const options: { name: string; value: string }[] = [];
                field?.enum?.forEach((value, index) => {
                    options.push({
                        name: field.enumTitles?.[index] || value,
                        value,
                    });
                });
                return { type: 'options', options, default: field.default ?? field.prefill ?? '' };
            }
            if (field.editor === 'datepicker') {
                return { type: 'string', placeholder: 'YYYY-MM-DD' };
            }
            return { type: 'string' };

        case 'integer':
            return {
                type: 'number',
                default: field.default ?? field.prefill ?? 0,
                typeOptions: {
                    ...(field.minimum !== undefined ? { minValue: field.minimum } : {}),
                    ...(field.maximum !== undefined ? { maxValue: field.maximum } : {}),
                },
            };

        case 'number':
            return {
                type: 'number',
                default: field.default ?? field.prefill ?? 0,
                typeOptions: {
                    ...(field.minimum !== undefined ? { minValue: field.minimum } : {}),
                    ...(field.maximum !== undefined ? { maxValue: field.maximum } : {}),
                },
            };

        case 'boolean':
            return {
                type: 'boolean',
                default: field.default ?? field.prefill ?? false,
            };

        case 'array':
            if (field.editor === 'json') {
                return { type: 'json' };
            }
            if (field.editor === 'requestListSources') {
                return {
                    type: 'fixedCollection',
                    typeOptions: { multipleValues: true },
                    default: {},
                    options: [
                        {
                            name: 'items',
                            displayName: 'items',
                            values: [
                                {
                                    displayName: 'item',
                                    name: 'url',
                                    type: 'string',
                                    default: '',
                                    ...getListItemPlaceholder(field, 'url'),
                                },
                            ],
                        },
                    ],
                };
            }
            if (field.editor === 'stringList') {
                return {
                    type: 'fixedCollection',
                    default: {},
                    typeOptions: { multipleValues: true },
                    options: [
                        {
                            name: 'values',
                            displayName: 'Values',
                            values: [
                                {
                                    displayName: 'Value',
                                    name: 'value',
                                    type: 'string',
                                    default: '',
                                    ...getListItemPlaceholder(field),
                                },
                            ],
                        },
                    ],
                };
            }
            if (field.editor === 'select') {
                const options: { name: string; value: string }[] = [];
                field?.items?.enum?.forEach((value, index) => {
                    options.push({
                        name: field.items?.enumTitles?.[index] || value,
                        value,
                    });
                });
                return {
                    type: 'multiOptions',
                    options,
                    default: [],
                };
            }
            if (field.editor === 'keyValue') {
                return {
                    type: 'fixedCollection',
                    default: {},
                    typeOptions: { multipleValues: true },
                    options: [
                        {
                            name: 'pairs',
                            displayName: 'Key-Value Pairs',
                            values: [
                                {
                                    displayName: 'Key',
                                    name: 'key',
                                    type: 'string',
                                    default: '',
                                },
                                {
                                    displayName: 'Value',
                                    name: 'value',
                                    type: 'string',
                                    default: '',
                                },
                            ],
                        },
                    ],
                };
            }
            return { type: 'json' };

        case 'object':
            if (field.editor === 'json' || field.editor === 'proxy') {
                return { type: 'json' };
            }
            return { type: 'json' };

        default:
            console.log(chalk.yellow('⚠️ Warning: ') + chalk.redBright(`Unsupported type: ${field.type}`));
            return { type: 'string' };
    }
}

/**
 * Build parameter assignments for buildActorInput function in properties.ts template
 */
function buildParameterAssignments(properties: INodeProperties[], optionalNumbers: Set<string>): {
    paramAssignments: string[];
    specialCases: string[];
} {
    const paramAssignments: string[] = [];
    const specialCases: string[] = [];

    for (const prop of properties) {
        const displayName = prop.displayName || prop.name;
        const comment = `		// ${displayName} (${prop.name})`;

        if (prop.type === 'fixedCollection') {
            // Generate inline logic for fixedCollection types
            for (const option of prop.options ?? []) {
                let transformLogic = `${prop.name}.${option.name}`;
                // Transform based on the option name (which indicates the type)
                if (option.name === 'values') {
                    // stringList: transform [{ value: "..." }] to ["..."]
                    transformLogic = `${prop.name}.${option.name}.map((item: any) => item.value)`;
                }
                // keyValue and requestListSources pass through as-is (as arrays)

                paramAssignments.push(`${comment}
		...getFixedCollectionParam(context, '${prop.name}', itemIndex, '${option.name}', '${transformLogic === `${prop.name}.${option.name}` ? 'passthrough' : 'mapValues'}'),`);
            }
        } else if (prop.type === 'json') {
            // Generate inline logic for JSON types with error handling
            paramAssignments.push(`${comment}
		...getJsonParam(context, '${prop.name}', itemIndex),`);
        } else if (prop.type === 'number' && optionalNumbers.has(prop.name)) {
            paramAssignments.push(`${comment}
		...getOptionalNumberParam(context, '${prop.name}', itemIndex),`);
        } else if (prop.type === 'number') {
            // Number types are always directly assigned
            paramAssignments.push(
                `${comment}\n		${prop.name}: context.getNodeParameter('${prop.name}', itemIndex),`
            );
        } else if (prop.type === 'dateTime' || (['string', 'options'].includes(prop.type) && !prop.required)) {
            // For optional dateTime and string fields, only include if not empty
            paramAssignments.push(`${comment}
		...getOptionalParam(context, '${prop.name}', itemIndex),`);
        } else {
            // Simple property assignment
            paramAssignments.push(
                `${comment}\n		${prop.name}: context.getNodeParameter('${prop.name}', itemIndex),`
            );
        }
    }

    return { paramAssignments, specialCases };
}


/**
 * Generate and write n8n integration files (properties.ts & execute.ts)
 */
export async function generateActorResources(
    client: ApifyClient,
    actor: Actor,
    actorId: string,
    propertiesPaths: string[],
    executePaths: string[],
    TARGET_CLASS_NAME: string
) {
    console.log('⚙️  Fetching properties from Actor input schema...');
    const { properties, inputSchema } = await createActorAppSchemaForN8n(client, actor);

    // --- Load templates ---
    const templatesDir = path.resolve('./scripts/functionTemplates');
    const propertiesTemplate = fs.readFileSync(path.join(templatesDir, 'properties.ts.tpl'), 'utf-8');
    const executeTemplate = fs.readFileSync(path.join(templatesDir, 'execute.ts.tpl'), 'utf-8');

    // --- Generate parameter assignments (now includes inline comments) ---
    const { paramAssignments } = buildParameterAssignments(properties, getOptionalNumberFields(inputSchema));

    // --- Generate properties.ts ---
    const propsWithDisplayOptions = properties.map((prop) => ({ ...prop }));
    const propsJson = JSON.stringify(propsWithDisplayOptions, null, 2);
    const newPropsContent = keepUsedHelpers(propertiesTemplate, paramAssignments.join('\n'))
        .replace('{{PROPERTIES_JSON}}', propsJson)
        .replace('{{PARAM_ASSIGNMENTS}}', paramAssignments.join('\n'));

    for (const filePath of propertiesPaths) {
        fs.writeFileSync(filePath, newPropsContent, 'utf-8');
        console.log(`✅ Updated properties in ${filePath}`);
    }

    // --- Generate execute.ts ---
    const newExecuteContent = executeTemplate
        .replace(/{{TARGET_CLASS_NAME}}/g, TARGET_CLASS_NAME);

    for (const filePath of executePaths) {
        fs.writeFileSync(filePath, newExecuteContent, 'utf-8');
        console.log(`✅ Updated execute function in ${filePath}`);
    }
}

/**
 * Drop the helper functions (wrapped in `// <helper:name>` markers) that no generated
 * assignment calls, so the compiled node has no unused functions.
 */
function keepUsedHelpers(template: string, assignments: string): string {
    const pruned = template.replace(
        /\/\/ <helper:(\w+)>\n([\s\S]*?)\/\/ <\/helper>\n/g,
        (_match, name: string, body: string) => (assignments.includes(`${name}(`) ? body : ''),
    );
    return pruned.includes('new NodeOperationError') ? pruned : pruned.replace(', NodeOperationError }', ' }');
}
