using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.NovaDataAccess.Modules;

namespace Eliza.Nova.Common.NovaDataAccess
{
    public class ApplicationModuleResolver : IModuleResolver
    {
        public Module Load(int reference)
        {
            return ModuleDataAccess.Load(reference);
        }
    }
}
