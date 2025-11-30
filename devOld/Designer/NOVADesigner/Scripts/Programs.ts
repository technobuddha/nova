namespace Programs
{
	export namespace Service
	{
		export function remove(programID: number): JQueryPromise<void>
		{
			return Ajax<void>('Programs', 'Remove', { programID: programID});
		}

		export function rename(programID: number, name: string): JQueryPromise<string>
		{
			return Ajax<string>('Programs', 'Rename', { programID: programID, name: name });
		}

		export function uniqueNames(): JQueryPromise<Array<string>>
		{
			return Ajax<Array<string>>('Programs', 'UniqueNames');
		}

		interface CreateResponse
		{
			programID:			number;
			name:				string;
		}

		export function create(customerID: number, directoryID: number): JQueryPromise<CreateResponse>
		{
			return Ajax<CreateResponse>('Programs', 'Create', { customerID: customerID, directoryID: directoryID });
		}
	}
}