namespace Import
{
	export namespace Service
	{
		interface ApplicationResults
		{
			OK:				boolean;
			Warnings:		string[];
			Error:			string;
			Line:			string;
			Position:		number;
			ApplicationId:	number;
			Name:			string;
		}

		export function application(programID: number, script: string, inbound: boolean, outbound: boolean): JQueryPromise<ApplicationResults>
		{
			return Ajax<ApplicationResults>('Import', 'Application', { programID: programID, script: script, inbound: inbound, outbound: outbound});
		}
	}
}
