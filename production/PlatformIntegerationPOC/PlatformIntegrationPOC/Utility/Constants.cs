using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.CloudX.InteractionDesigner.PlatformIntegration.Utility
{
	/// <summary>
	/// Constants
	/// Simple constant values used in the platform integration code
	/// </summary>
	public static class Constants
	{
		// from AppFramework\Utils\Constants.cs
		// used as the AM/PM boundary when calculating time of day
		public const int DefaultDayTimeTransition = 16;

		// specific to platform integration
		// markup tags used to find dynamic content in the HTML template
		//		public const string DynamicVariableSelector = ".elizadynvar";
		public const string ElizaDefinitionSelector = ".elizadefinition";
		public const string DynamicContentSelector = ".elizadyncontent";
		public const string DynamicContentBoxesSelector = ".elizadyncontent_boxes";
		public const string DynamicContentBoxSelector = ".elizadyncontent_box";
		public const string DynamicContentTitleSelector = ".elizadyncontent-title";
		public const string DynamicContentContentSelector = ".elizadyncontent-content";
		public const string DynamicContentRulesSelector = ".elizadyncontent_rules";
		// markup tag used to extract the fully rendered HTML after processing
		public const string BodySelector = "body";
		public const string ElizaDynContentPluginName = "elizadyncontent";
	}
}