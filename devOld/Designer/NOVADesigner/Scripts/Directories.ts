namespace Directories
{
	export namespace Service
	{
		export function paths(): JQueryPromise<Array<string>>
		{
			return Ajax<Array<string>>('Directories', 'Paths');
		}

		export function list(): JQueryPromise<Array<string>>
		{
			return Ajax<Array<string>>('Directories', 'List');
		}

		export function remove(directoryID: number): JQueryPromise<void>
		{
			return Ajax<void>('Directories', 'Remove', { directoryID: directoryID });
		}

		export function rename(directoryID: number, name: string): JQueryPromise<string>
		{
			return Ajax<string>('Directories', 'Rename', { directoryID: directoryID, name: name });
		}

		interface CreateResult
		{
			directoryID:			number;
			name:					string;
		}

		export function create(parentID: number): JQueryPromise<CreateResult>
		{
			return Ajax<CreateResult>('Directories', 'Create', { parentID: parentID });
		}
	}
}