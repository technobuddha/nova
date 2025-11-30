using Newtonsoft.Json;
using System;

namespace Eliza.Nova.Common.ApplicationContent.Objects.VoiceTalents
{
    /// <summary>
    /// Class VoiceTalent.
    /// </summary>
    [JsonObject(MemberSerialization.OptIn)]
	public class VoiceTalent: IEquatable<VoiceTalent>
	{
		#region Constructor
		/// <summary>
		/// Initializes a new instance of the <see cref="VoiceTalent"/> class.
		/// </summary>
		public VoiceTalent()
		{
			this.Name			= null;
			this.Gender			= null;
			this.Language		= null;
		}

        /// <summary>
        /// Initializes a new instance of the <see cref="VoiceTalent"/> class.
        /// </summary>
        /// <param name="name">The name.</param>
        /// <param name="voiceTalent">The voiceTalent.</param>
        /// <param name="voiceTalent">The voiceTalent.</param>
        public VoiceTalent(string name, string gender, string language)
		{
			this.Name			= name;
			this.Gender			= gender;
			this.Language		= language;
		}
		#endregion

		#region Properties
		/// <summary>
		/// Gets or sets the voice talent name.
		/// </summary>
		/// <value>The prompt text.</value>
		[JsonProperty]
		public		string			Name				{ get; set; }

		/// Gets or sets the voice talent.
		/// </summary>
		/// <value>The voice talent.</value>
		[JsonProperty]
		public		string			Language			{ get; set; }
		/// <summary>
		/// Gets or sets the voiceTalent.
		/// </summary>
		/// <value>The voiceTalent.</value>
		[JsonProperty]
		public		string			Gender				{ get; set; }
        #endregion

        #region IEquatable
        public bool Equals(VoiceTalent other)
		{
			return other != null &&
				(this.Name		== null ? other.Name		== null :this.Name.Equals(other.Name))			&&
				(this.Language	== null ? other.Language	== null :this.Language.Equals(other.Language))	&&
				(this.Gender	== null ? other.Gender		== null :this.Gender.Equals(other.Gender));
		}
		#endregion
	}
}