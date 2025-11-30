#if JC
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Applications;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.AudioPrompts;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.ModuleComponents;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Modules;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Prompts;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.VoiceTalents;
using Eliza.CloudX.InteractionDesignerCommon.NovaDataAccess.Applications;
using Eliza.CloudX.InteractionDesignerCommon.NovaDataAccess.AudioPrompts;
using Eliza.CloudX.InteractionDesignerCommon.NovaDataAccess.Modules;
using Eliza.CloudX.InteractionDesignerCommon.NovaDataAccess.VoiceTalents;
using System.Collections.Generic;
using System.Linq;

namespace Eliza.CloudX.InteractionDesignerCommon.NovaContentTransformationsLib.CRUD
{
    public static class ApplicationPropertiesChanged
    {
        public static void ApplicationPropertiesChanged(Application application, Module module)
        {
            if ( (application is SmsApplication) && (module is SmsModule))
            {
                SmsModule smsModule = module as SmsModule;
                foreach (string lang in new List<string>(smsModule.Components.Keys))
                {
                    if (!application.Languages.Contains(lang))
                        smsModule.Components.Remove(lang);
                }
                ModuleFactory.Save(module);
            }
            else if ( application is EmailApplication )
            {
                ModuleFactory.Save(module);
            }
            else if ( (application is SpeechApplication) && (module is VoiceModule))
            {
                VoiceModule voiceModule = module as VoiceModule;
                SpeechApplication speechApplication = application as SpeechApplication;
                foreach (string lang in new List<string>(voiceModule.Components.Keys))
                {
                    if (!speechApplication.Languages.Contains(lang))
                        voiceModule.Components.Remove(lang);
                }

                foreach (string vt in new List<string>(voiceModule.VoiceTalents.Values))
                {
                    if (!speechApplication.VoiceTalents.Contains(vt))
                        voiceModule.VoiceTalents.Remove(vt);
                }

                foreach (string lang in speechApplication.Languages)
                {
                    if (!voiceModule.VoiceTalents.ContainsKey(lang) || string.IsNullOrWhiteSpace(voiceModule.VoiceTalents[lang]))
                    {
                        IEnumerable<string> avts = speechApplication.VoiceTalents.Where(name => { VoiceTalent vt = VoiceTalentFactory.Load(name); return vt != null && vt.Language == lang; });

                        if (avts.Count() == 1)
                            voiceModule.VoiceTalents[lang] = avts.Single();
                    }
                }

                speechApplication.Visit
                (module: (Module visitedModule) =>
                {
                    visitedModule.Visit
                (component: (string language, ModuleComponent component) =>
                        {
                            component.Visit
                        (promptList: (PromptList promptList) =>
                                {
                                    promptList.Visit
                                (prompt: (Prompt p) =>
                                        {
                                            if (p is MarkedPromptBindable)
                                            {
                                                MarkedPromptBindable mpb = p as MarkedPromptBindable;

                                                foreach (PromptBinding pb in mpb.Bindings.Values)
                                                {
                                                    if (pb.BoundAudioPrompt != null)
                                                    {
                                                        AudioPrompt ap = AudioPromptFactory.Load(pb.BoundAudioPrompt);

                                                        if (ap != null)
                                                        {
                                                            if (!speechApplication.VoiceTalents.Contains(AudioPromptFactory.Load(pb.BoundAudioPrompt).VoiceTalent))
                                                                pb.BoundAudioPrompt = null;
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                );
                                }
                        );
                        }
                );
                }
                );

                ModuleFactory.Save(module);
            }
        }
    }
}
#endif