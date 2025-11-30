using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	[DifferenceDetector]
	[SimilarityDetector]
	[JsonObject(MemberSerialization.OptIn)]
	public class Note : ModuleComponent
	{
		#region Constructors
		public Note()
			:this(new List<string>(), false, false)
		{
		}

		public Note(string note, bool publicNote = false, bool todo = false)
			:this(new List<string>{ note }, publicNote, todo)
		{
		}

		public Note(List<string> note, bool publicNote = false, bool todo = false)
			:base()
		{
			this.NoteString		= note;
			this.InternalNote	= publicNote;
			this.ToDo			= todo;
		}
		#endregion
		#region Properties
		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector), 
			ValueReaderType = typeof(CombineListOfStringValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector), 
			ValueReaderType = typeof(CombineListOfStringValueReader))]
		[JsonProperty]
		public	List<string>	NoteString									{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public	bool			InternalNote								{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public	bool			ToDo										{ get; set; }
		#endregion
		#region Methods
		public override	void			Mark(Application application)
		{
		}

		public	override	void			Unmark(Application application)
		{
		}

		public	override	void			Unbind(Application application)
		{
		}

		public override			void		Visit(Action<ModuleComponent> component)
		{
		}

		public override			void		Visit(Action<PromptList> promptList)
		{
		}

		/// <summary>
		/// Builds a list of all Definition Names found amongst this component and its children
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		/// <param name="includeChildren">When true, a component with children must call ScanDefinitions on its children.</param>
		public override void	ScanDefinitions(UniqueDefinitionNames foundNames, bool includeChildren = true)
		{
		}
		#endregion
		#region IEquatable
		public bool Equals(Note other)
		{
			return other != null && base.Equals(other) &&
				(this.NoteString		== null	? other.NoteString			== null	:this.NoteString.EqualsList(other.NoteString))				&&
				(this.InternalNote.Equals(other.InternalNote));
		}
		#endregion
	}
}
