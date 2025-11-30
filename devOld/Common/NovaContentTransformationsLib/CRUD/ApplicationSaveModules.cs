#if JC
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Applications;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Modules;
using Eliza.CloudX.InteractionDesignerCommon.NovaContentTransformationsLib.CRUD;

namespace Eliza.CloudX.InteractionDesignerCommon.NovaDataAccess.Modules
{
    public static class ApplicationSaveModulesFactory
    {
        public static ApplicationSaveModules Create(Application application)
        {
            ApplicationSaveModules asm = null;

            if (application is EmailApplication)
                asm = new EmailApplicationSaveModules(application as EmailApplication);
            else if(application is SpeechApplication)
                asm = new SpeechApplicationSaveModules(application as SpeechApplication);
            else if (application is SmsApplication)
                asm = new SmsApplicationSaveModules(application as SmsApplication);
            else if (application is FlowApplication)
                asm = new FlowApplicationSaveModules(application as FlowApplication);

            return asm;
        }
    }
    public class ApplicationSaveModules
    {
        public virtual void SaveModules()
        {
        }
        public virtual void Save(int applicationID, Module module)
        {
            if (module != null)
            {
                module.ApplicationId = applicationID;
                ModuleFactory.Save(module);
            }
        }
    }

    public class FlowApplicationSaveModules : ApplicationSaveModules
    {
        protected FlowApplication FlowApplication;
        public FlowApplicationSaveModules(FlowApplication flowApplication)
        {
            FlowApplication = flowApplication;
        }
        public override void SaveModules()
        {
            Save(FlowApplication.ApplicationId.Value, FlowApplication.Flow.Module);
        }
    }
    public class SpeechApplicationSaveModules : FlowApplicationSaveModules
    {
        public SpeechApplicationSaveModules(SpeechApplication speechApplication) : base(speechApplication)
        {
        }

        public override void SaveModules()
        {
            base.SaveModules();
            SpeechApplication speechApplication = FlowApplication as SpeechApplication;

            Save(FlowApplication.ApplicationId.Value, speechApplication.Inbound.Module);
            Save(FlowApplication.ApplicationId.Value, speechApplication.Outbound.Module);

            foreach (ModuleReference<SpeechModule> reference in speechApplication.Modules)
                Save(speechApplication.ApplicationId.Value, reference.Module);
        }
    }

    public class EmailApplicationSaveModules : FlowApplicationSaveModules
    {
        public EmailApplicationSaveModules(EmailApplication emailApplication) : base(emailApplication)
        {

        }
        public override void SaveModules()
        {
            base.SaveModules();
            EmailApplication emailApplication = FlowApplication as EmailApplication;

            foreach (ModuleReference<EmailModule> reference in emailApplication.Modules)
                Save(emailApplication.ApplicationId.Value, reference.Module);
        }
    }

    public class SmsApplicationSaveModules : FlowApplicationSaveModules
    {
        public SmsApplicationSaveModules(SmsApplication smsApplication) : base(smsApplication)
        {
        }
        public override void SaveModules()
        {
            base.SaveModules();
            SmsApplication smsApplication = FlowApplication as SmsApplication;

            foreach (ModuleReference<SmsModule> reference in smsApplication.Modules)
                Save(smsApplication.ApplicationId.Value, reference.Module);
        }
    }
}
#endif