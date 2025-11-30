using System;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	[DifferenceDetector(typeof(LoopBlockEntityDifferenceDetector))]
	[SimilarityDetector(typeof(LoopBlockEntitySimilarityDetector))]
	[JsonObject(MemberSerialization.OptIn)]
	public class LoopBlock : ModuleComponent
	{
		#region Constructors
		public LoopBlock()
			:this(LoopType.CountBased, "00:00", 1, new List<ModuleComponent>())
		{
		}

		public LoopBlock(LoopType type, string loopTime, int loopCount, List<ModuleComponent> loopContents)
			:base()
		{
			this.LoopType = type;
			this.LoopTime = loopTime;
			this.LoopCount = loopCount;
			this.LoopContents = loopContents;
		}

		#endregion
		#region Fields
		private	TimeSpan	_loopTime;
		#endregion
		#region Properties
		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public LoopType					LoopType					{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public string					LoopTime
		{
			get { return _loopTime.ToString("mm\\:ss"); }
			set { _loopTime = TimeSpan.Zero; if(value != null) TimeSpan.TryParse("00:00:" + value, out _loopTime); }
		}

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public int						LoopCount					{ get; set; }

		[ChildrenForDifferenceTree]
		[JsonProperty]
		public List<ModuleComponent>	LoopContents				{ get; set; }
		#endregion
		#region Methods

		public override void		Mark(Application application)
		{
			foreach(ModuleComponent component in this.LoopContents)
			{
				component.Mark(application);
			}
		}

		public override void		Unmark(Application application)
		{
			foreach(ModuleComponent component in this.LoopContents)
			{
				component.Unmark(application);
			}
		}

		public		override	void		Unbind(Application application)
		{
			foreach(ModuleComponent component in this.LoopContents)
			{
				component.Unbind(application);
			}
		}

		public override			void		Visit(Action<ModuleComponent> component)
		{
			foreach(ModuleComponent mc in this.LoopContents)
			{
				component?.Invoke(mc);
				mc.Visit(component);
			}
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
			if (includeChildren)
			{
				if (this.LoopContents != null)
					foreach (var component in LoopContents)
						component.ScanDefinitions(foundNames);
			}
		}
		#endregion
		#region IEquatable
		public bool Equals(LoopBlock other)
		{
			return	other != null && base.Equals(other)																					  &&
					(this.LoopType.Equals(other.LoopType)																				) &&
					(this.LoopTime.Equals(other.LoopTime)																				) &&
					(this.LoopCount.Equals(other.LoopCount)																				) &&
					(this.LoopContents == null	 ?	other.LoopContents  == null		: this.LoopContents.EqualsList(other.LoopContents)	);
		}
		#endregion
		#region TimeSpanCOnverter
		#if false
		public class JsonTimeSpanConverter : JsonConverter
		{
			public override bool CanConvert(Type objectType)
			{
				return objectType == typeof(TimeSpan?);
			}

			public override void WriteJson(JsonWriter writer, object value, JsonSerializer serializer)
			{
				writer.WriteStartObject();
				writer.WritePropertyName("$type");
				writer.WriteValue(value.GetType().FullName);
				writer.WritePropertyName("$value");
				writer.WriteValue(value);
				writer.WriteEndObject();
			}

			public override object ReadJson(JsonReader reader, Type type, object value, JsonSerializer serializer)
			{
				return value;
			}
		}
		#endif
		#endregion
	}
}
