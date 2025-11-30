using System;
using System.Collections.Generic;
using System.Text;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	[JsonObject(MemberSerialization.OptIn)]
	public abstract class MarkedPromptComposite: MarkedPrompt, IEquatable<MarkedPromptComposite>
	{
		#region Constructor
		public MarkedPromptComposite()
			:this(new List<Fragment>())
		{
		}

		public MarkedPromptComposite(List<Fragment> fragments)
			:base()
		{
			this.Fragments	= fragments;
		}
		#endregion
		#region Properties
		[JsonProperty]
		public	List<Fragment>								Fragments					{ get; set; }

		public	override string								PromptText
		{
			get
			{
				StringBuilder	sb = new StringBuilder();

				foreach(Fragment fragment in this.Fragments)
				{
					sb.Append(fragment.PromptText);
				}
				return sb.ToString();
			}
		}
		#endregion
		#region Methods
		public override string Display(DefinitionResolver resolver)
		{
			var sb	= new StringBuilder();

			foreach(var fragment in this.Fragments)
				sb.Append(fragment.Display(resolver));
			return sb.ToString();
		}
		/// <summary>
		/// Builds a list of all Definition Names found in this Prompt
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		public override void ScanDefinitions(UniqueDefinitionNames foundNames, object source)
		{
			if (Fragments != null)
				foreach (var item in Fragments)
					item.ScanDefinitions(foundNames, source);
		}
		#endregion
		#region IEquatable
		public bool Equals(MarkedPromptComposite other)
		{
			return	(other != null && base.Equals(other)																	) &&
					(this.Fragments == null		? other.Fragments	== null	: this.Fragments.EqualsList(other.Fragments)	);
		}
		#endregion
	}
}
