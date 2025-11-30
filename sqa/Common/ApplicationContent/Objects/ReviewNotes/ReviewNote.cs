using System;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ReviewNotes
{
	[JsonObject(MemberSerialization.OptIn)]
	public class ReviewNote
	{
		//#region Constructor
		public ReviewNote(Guid componentID, int sequence, string summary, string description, string userName, string created)
		{
			this.IsResolved		= false;
			this.ComponentID	= componentID;
			this.Sequence		= sequence;
			this.Summary		= summary;
			this.Description	= description;
			this.Creator		= userName;
			this.Created		= created;
		}
		//#endregion

		//#region Fields
		private	DateTime		_created;
		private DateTime		_resolved;
		//#endregion
		//#region static
		public const string		format		= "dd-MMM-yyyy hh:mm tt";


		//#region Properties
		[JsonProperty]
		public	bool		IsResolved						{ get; set; }

		[JsonProperty]
		public	Guid		ComponentID						{ get; set; }

		[JsonProperty]
		public	int?		Sequence						{ get; set; }

		[JsonProperty]
		public	string		Summary							{ get; set; }

		[JsonProperty]
		public	string		Description						{ get; set; }

		[JsonProperty]
		public	string		Creator							{ get; set; }

		[JsonProperty]
		public	string		Created
		{
			get { return _created.ToString(format); }
			set { _created = DateTime.MinValue; if(value != null) DateTime.TryParse(value, out _created); }
		}

		[JsonProperty]
		public string		Resolution						{ get; set; }

		[JsonProperty]
		public string		Resolver						{ get; set; }

		[JsonProperty]
		public	string		Resolved
		{
			get { return this.IsResolved ? _resolved.ToString(format) : null; }
			set { _resolved = DateTime.MinValue; if(value != null) DateTime.TryParse(value, out _resolved); }
		}
		//#endregion
	}
}
