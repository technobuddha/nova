namespace ReviewNotes
{
	//#region ReviewNote
	export class ReviewNote
	{
		constructor(object?: any)
		{
			this.$type			= ReviewNote.$type;
			this.IsResolved		= _.defaultTo(object && object.IsResolved,	false);
			this.ComponentID	= _.defaultTo(object && object.ComponentID, null);
			this.Sequence		= _.defaultTo(object && object.Sequence,	null);
			this.Summary		= _.defaultTo(object && object.Summary,		String.empty);
			this.Description	= _.defaultTo(object && object.Description,	String.empty);
			this.Creator		= _.defaultTo(object && object.Creator,		Access.getDisplayName());
			this.Created		= _.defaultTo(object && object.Created,		new Date().format(ReviewNote.dateFormat));
			this.Resolution		= _.defaultTo(object && object.Resolution,	null);
			this.Resolver		= _.defaultTo(object && object.Resolver,	null);
			this.Resolved		= _.defaultTo(object && object.Resolved,	null);
		}

		public		$type:					string;
		public		IsResolved:				boolean;
		public		ComponentID:			string;
		public		Sequence:				number;
		public		Summary:				string;
		public		Description:			string;
		public		Creator:				string;
		public		Created:				string;
		public		Resolution:				string;
		public		Resolver:				string;
		public		Resolved:				string;

		public		serialize()
		{
			return $.extend({ $type: this.$type }, this);
		}

		static		$type:					string		= 'ReviewNote';
		static		dateFormat:				string		= 'DD-MMM-YYYY hh:mm AM';
	}
	//#endregion

	export namespace Service
	{
		export function getApplicationNotes(applicationID: number): JQueryPromise<ReviewNote[]>
		{
			return $.Deferred<ReviewNote[]>(function(defer)
			{
				Ajax<ReviewNote[]>('ReviewNotes', 'GetApplicationNotes', { applicationID: applicationID })
				.done
				(	function(notes)
					{
						defer.resolve(_.map(notes, (note) => new ReviewNote(note)));
					}
				);
			}).promise();
		}

		export function resolve(applicationID: number, componentID: string, sequence: number, resolution: string, resolver: string, resolved: string): JQueryPromise<void>
		{
			return Ajax<void>('ReviewNotes', 'Resolve', { applicationID: applicationID, componentID: componentID, sequence: sequence, resolution: resolution, resolver: resolver, resolved: resolved });
		}

		export function create(applicationID: number, componentID: string, summary: string, description: string, creator: string, created: string): JQueryPromise<void>
		{
			return Ajax<void>('ReviewNotes', 'Create', { applicationID: applicationID, componentID: componentID, summary: summary, description: description, creator: creator, created: created });
		}
	}
}