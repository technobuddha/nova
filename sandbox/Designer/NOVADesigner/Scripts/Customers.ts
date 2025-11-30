namespace Customers
{
	let _select:	NumberDictionary<string>;

	//#region export get select
	export declare let select:	NumberDictionary<string>;
	Object.defineProperty(Customers, 'select',	{ get: function() { return _select; }		});
	//#endregion

	export function get(customerID: number): string
	{
		return _select[customerID];
	}

	export function initialize(callback?: () => void): void
	{
		Service.get()
		.done
		(	function(customers)
			{
				_select	= customers;
				if(callback) callback();
			}
		);
	}

	export namespace Service
	{
		export function get(): JQueryPromise<NumberDictionary<string>>
		{
			return $.Deferred<NumberDictionary<string>>(function(defer)
			{
				Ajax<NumberDictionary<string>>('Customers', 'Get')
				.done
				(	function(customers)
					{
						delete customers['$type'];
						defer.resolve(customers);
					}
				);
			}).promise();
		}

		export function uniqueNames(): JQueryPromise<Array<string>>
		{
			return Ajax<Array<string>>('Customers', 'UniqueNames');
		}

		interface CreateResponse
		{
			customerID:				number;
			name:					string;
		}

		export function create(directoryID: number): JQueryPromise<CreateResponse>
		{
			return Ajax<CreateResponse>('Customers', 'Create', { directoryID: directoryID })
			.done(() => initialize());
		}

		export function rename(customerID: number, name: string): JQueryPromise<string>
		{
			return Ajax<string>('Customers', 'Rename', { customerID: customerID, name: name })
			.done(() => initialize());
		}

		export function remove(customerID: number): JQueryPromise<void>
		{
			return Ajax<void>('Customers', 'Remove', { customerID: customerID })
			.done(() => initialize());
		}


		export function getCustomerIdForApplication(applicationId : number): JQueryPromise<number>
		{
			return Ajax<number>('Customers', 'GetCustomerIdForApplication', { applicationId: applicationId });
		}

	}
}