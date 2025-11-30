using System;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	[DifferenceDetector(typeof(TransferEntityDifferenceDetector))]
	[SimilarityDetector(typeof(TransferEntitySimilarityDetector))]
	[JsonObject(MemberSerialization.OptIn)]
	public class Transfer : ModuleComponent
	{
		#region Constructors
		public	Transfer()
			:this(null, TransferType.UNKNOWN, new PromptList(), new PromptList(), new PromptList(), new PromptList(), 0, new PromptList(), new PromptList(), new PromptList(), new PromptList())
		{
		}

		public	Transfer(string transferLabel, TransferType transferType, PromptList transferNumber, PromptList callerID, PromptList intro, PromptList music, int whisperLoopCount, PromptList whisper, PromptList presence, PromptList ivrNavigation, PromptList postAccept)
			:base()
		{
			this.TransferLabel		= transferLabel;
			this.TransferNumber		= transferNumber;
			this.CallerID			= callerID;
			this.Intro				= intro;
			this.Music				= music;
			this.WhisperLoopCount	= whisperLoopCount;
			this.Whisper			= whisper;
			this.Presence			= presence;
			this.IvrNavigation		= ivrNavigation;
			this.PostAccept			= postAccept;
		}
		#endregion
		#region Properties
		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public	string					TransferLabel											{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public	TransferType			TransferType											{ get; set; }

		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	PromptList				TransferNumber											{ get; set; }

		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	PromptList				CallerID												{ get; set; }

		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	PromptList				Intro													{ get; set; }

		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	PromptList				Music													{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public	int						WhisperLoopCount										{ get; set; }

		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	PromptList				Whisper													{ get; set; }

		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	PromptList				Presence												{ get; set; }

		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	PromptList				IvrNavigation											{ get; set; }

		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector),
			ValueReaderType =typeof(PromptListValueReader))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	PromptList				PostAccept												{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public	string					LiveAgentApplication									{ get; set; }

		#endregion
		#region Methods
		public override void Mark(Application application)
		{
			this.Intro.Mark(application);
			this.Music.Mark(application);
			this.Whisper.Mark(application);
			this.Presence.Mark(application);
			this.IvrNavigation.Mark(application);
			this.PostAccept.Mark(application);
		}

		public override void Unmark(Application application)
		{
			this.Intro.Unmark();
			this.Music.Unmark();
			this.Whisper.Unmark();
			this.Presence.Unmark();
			this.IvrNavigation.Unmark();
			this.PostAccept.Unmark();
		}

		public override void Unbind(Application application)
		{
			this.Intro.Unbind();
			this.Music.Unbind();
			this.Whisper.Unbind();
			this.Presence.Unbind();
			this.IvrNavigation.Unbind();
			this.PostAccept.Unbind();
		}

		public override			void		Visit(Action<ModuleComponent> component)
		{
		}

		public override			void		Visit(Action<PromptList> promptList)
		{
			promptList?.Invoke(this.Intro);
			promptList?.Invoke(this.Music);

			switch (this.TransferType)
			{
				case TransferType.TRANSFER_WHISPER:
					promptList?.Invoke(this.Whisper);
					promptList?.Invoke(this.IvrNavigation);
					break;
				case TransferType.TRANSFER_INTERACTIVE:
					promptList?.Invoke(this.Whisper);
					promptList?.Invoke(this.IvrNavigation);
					promptList?.Invoke(this.Presence);
					promptList?.Invoke(this.PostAccept);
					break;
			}

		}

		/// <summary>
		/// Builds a list of all Definition Names found amongst this component and its children
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		/// <param name="includeChildren">When true, a component with children must call ScanDefinitions on its children.</param>
		public override void	ScanDefinitions(UniqueDefinitionNames foundNames, bool includeChildren = true)
		{
			this.TransferNumber?.ScanDefinitions(foundNames, this);
			this.CallerID?.ScanDefinitions(foundNames, this);
			this.Intro?.ScanDefinitions(foundNames, this);
			this.Music?.ScanDefinitions(foundNames, this);
			this.Whisper?.ScanDefinitions(foundNames, this);
			this.IvrNavigation?.ScanDefinitions(foundNames, this);
			this.Presence?.ScanDefinitions(foundNames, this);
			this.PostAccept?.ScanDefinitions(foundNames, this);
		}
		#endregion
		#region IEquatable
		public bool Equals(Transfer other)
		{
			return other != null && base.Equals(other) &&
				(this.TransferLabel				== null ? other.TransferLabel				== null :this.TransferLabel.Equals(other.TransferLabel))	&&
				(this.Intro						== null ? other.Intro						== null :this.Intro.Equals(other.Intro))					&&
				(this.Music						== null ? other.Music						== null :this.Music.Equals(other.Music))					&&
				(this.Whisper					== null ? other.Whisper						== null :this.Whisper.Equals(other.Whisper))				&&
				(this.Presence					== null ? other.Presence					== null :this.Presence.Equals(other.Presence))				&&
				(this.IvrNavigation				== null ? other.IvrNavigation				== null :this.IvrNavigation.Equals(other.IvrNavigation))	&&
				(this.PostAccept				== null ? other.PostAccept					== null :this.PostAccept.Equals(other.PostAccept));
		}
		#endregion
	}
}
