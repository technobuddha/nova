using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	public interface IModuleResolver
	{
		Module			Load(int reference);
	}
}
