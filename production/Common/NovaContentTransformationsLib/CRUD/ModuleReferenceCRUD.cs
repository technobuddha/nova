#if JC
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Modules;
using Eliza.CloudX.InteractionDesignerCommon.NovaDataAccess.Modules;

namespace Eliza.CloudX.InteractionDesignerCommon.NovaContentTransformationsLib.CRUD
{
    public class ModuleReferenceCRUD<T> where T : Module
    {
        ModuleReference<T> ModuleReference = null;
        public ModuleReferenceCRUD(ModuleReference<T> moduleReference)
        {
            ModuleReference = moduleReference;
        }

        public void Save(int applicationID)
        {
            Module module = ModuleReference.Module;
            if (module != null)
            {
                module.ApplicationId = applicationID;
                ModuleFactory.Save(module);
            }
        }
    }
}

#endif
