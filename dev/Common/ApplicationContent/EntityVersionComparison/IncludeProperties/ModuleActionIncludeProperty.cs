using Eliza.Nova.Common.EntityVersionComparison.EntityStateIncludesProperty;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.IncludeProperties
{
	/// <summary>
	/// The ModuleAction.ActionType property selects the subset of properties.
	/// </summary>
	public class ModuleActionIncludeProperty : 
		BaseEntityStateIncludesProperty<ModuleAction, ModuleActionType>
	{

		protected override string GetPropertyNameWithValue()
		{
			return nameof(ModuleAction.ActionType);
		}

		protected override void Prepare()
		{
			Register(ModuleActionType.Delay, nameof(ModuleAction.Time));

			Register(ModuleActionType.GetUsersByMrn, nameof(ModuleAction.ActionDefinition));

			Register(ModuleActionType.GetUsersByPhone, nameof(ModuleAction.ActionDefinition));

			Register(ModuleActionType.SetCallResult, nameof(ModuleAction.CallResult));

			Register(ModuleActionType.SetDefinition,
				nameof(ModuleAction.ActionDefinition), 
				nameof(ModuleAction.ActionValue),
				nameof(ModuleAction.Operator));

			Register(ModuleActionType.SetLanguage, nameof(ModuleAction.Language));
			Register(ModuleActionType.StarTransfer, nameof(ModuleAction.Target));

/* these have no additional properties.
			Register(ModuleActionType.EndCall);
			Register(ModuleActionType.ExitLoop);
			Register(ModuleActionType.ExitModule);
			Register(ModuleActionType.SetNextInboundUser);
			Register(ModuleActionType.ResetUser);
*/		}
	}
}
