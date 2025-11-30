namespace Initialization
{
	export namespace Service
	{
		interface AvailableResult
		{
			AvailableResult:	boolean;
		}

		export function available(): JQueryPromise<AvailableResult>
		{
			return Ajax<AvailableResult>('Initialization', 'Available');
		}
	}
}