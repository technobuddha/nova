using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.AudioPrompts;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.Nova.Common.ApplicationContent.Objects.VoiceTalents;
using Eliza.Nova.Common.NovaDataAccess.Genders;
using Eliza.Nova.Common.NovaDataAccess.Languages;
using Eliza.Nova.Common.NovaDataAccess.VoiceTalents;
using System.Collections.Generic;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Prompts
{
    public static class PromptAutoBinder
    {
        public static BindingResults AutoBind(MarkedPromptBindable markedPromptBindable, string voiceTalentName)
        {
            BindingResults results = new BindingResults(markedPromptBindable);

            foreach (KeyValuePair<string, PromptBinding> kvp in markedPromptBindable.Bindings)
            {
                PromptBinding binding = kvp.Value;

                if (binding.BoundAudioPrompt == null)
                {
                    VoiceTalent voiceTalent = VoiceTalentDataAccess.Load(voiceTalentName);

                    AudioPrompt exactMatch = AudioPromptSearch.ExactMatch
                    (
                        searchPromptText: binding.PromptText,
                        searchLanguage: LanguageDataAccess.Load(voiceTalent.Language).Name,
                        searchGender: GenderDataAccess.Load(voiceTalent.Gender).Name,
                        searchVoiceTalent: voiceTalent.Name,
                        searchTags: markedPromptBindable.Tags == null ? null : string.Join(" ", markedPromptBindable.Tags)
                    );

                    if (exactMatch == null)
                    {
                        binding.BoundAudioPrompt = null;
                        results.NotBound += 1;
                    }
                    else
                    {
                        binding.BoundAudioPrompt = exactMatch.Name;
                        results.Bound += 1;
                    }
                }
            }

            return results;
        }

        public static void AutoBind(PromptList promptList, string voiceTalentName)
        {
            if (promptList.IsMarked)
            {
                foreach (MarkedPrompt prompt in promptList.GetAll())
                {
                    if (prompt is MarkedPromptBindable)
                    {
                       AutoBind((prompt as MarkedPromptBindable), voiceTalentName);
                    }
                }
            }
        }

        public static void AutoBind(SpeechApplication application)
        {
            AutoBind(application, application.Inbound.Module);
            AutoBind(application, application.Outbound.Module);

            foreach (ModuleReference<SpeechModule> module in application.Modules)
            {
                AutoBind(application, module.Module);
            }
        }

        public static void AutoBind(Application application, VoiceModule voiceModule)
        {
            foreach (KeyValuePair<string, List<ModuleComponent>> kvp in voiceModule.Components)
            {
                foreach (ModuleComponent component in kvp.Value)
                {
                    BindableComponent bindableComponent = BindableComponentFactory.Create(component);
                    bindableComponent.AutoBind(application, voiceModule, voiceModule.VoiceTalents[kvp.Key]);
                }
            }
        }
    }

    public static class BindableComponentFactory
    {
        public static BindableComponent Create(ModuleComponent moduleComponent)
        {
            BindableComponent component = null;
            if (moduleComponent is ConditionBlock)
                component = new ConditionBlockBindableComponent(moduleComponent);

            else if (moduleComponent is LoopBlock)
                component = new LoopBlockBindableComponent(moduleComponent);

            else if (moduleComponent is ModuleAction)
                component = new ModuleActionBindableComponent(moduleComponent);

            else if (moduleComponent is ModuleCase)
                component = new ModuleCaseBindableComponent(moduleComponent);

            else if (moduleComponent is Question)
                component = new QuestionBindableComponent(moduleComponent);

            else if (moduleComponent is Statement)
                component = new StatementBindableComponent(moduleComponent);

            else if (moduleComponent is Transfer)
                component = new TransferBindableComponent(moduleComponent);
            else
                component = new BindableComponent(moduleComponent);
            return component;
        }
    }
    public class BindableComponent
    {
        public ModuleComponent ModuleComponent;
        public BindableComponent(ModuleComponent moduleComponent)
        {
            ModuleComponent = moduleComponent;
        }
        public virtual void AutoBind(Application application, VoiceModule voiceModule, string voiceTalentName)
        {
        }
    }

    public class ConditionBlockBindableComponent : BindableComponent
    {
        public ConditionBlockBindableComponent(ModuleComponent moduleComponent) : base(moduleComponent)
        {
        }
        public override void AutoBind(Application application, VoiceModule voiceModule, string voiceTalentName)
        {
            ConditionBlock conditionBlock = ModuleComponent as ConditionBlock;
            foreach (ModuleComponent component in conditionBlock.ConditionContents)
            {
                BindableComponentFactory.Create(component).AutoBind(application, voiceModule, voiceTalentName);
            }
        }
    }
    public class LoopBlockBindableComponent : BindableComponent
    {
        public LoopBlockBindableComponent(ModuleComponent moduleComponent) : base(moduleComponent)
        {
        }
        public override void AutoBind(Application application, VoiceModule voiceModule, string voiceTalentName)
        {
            LoopBlock loopBlock = ModuleComponent as LoopBlock;
            foreach (ModuleComponent component in loopBlock.LoopContents)
            {
                BindableComponentFactory.Create(component).AutoBind(application, voiceModule, voiceTalentName);
            }
        }
    }
    public class ModuleActionBindableComponent : BindableComponent
    {
        public ModuleActionBindableComponent(ModuleComponent moduleComponent) : base(moduleComponent)
        {
        }
        public override void AutoBind(Application application, VoiceModule voiceModule, string voiceTalentName)
        {
            ModuleAction moduleAction = ModuleComponent as ModuleAction;
            if (moduleAction.ActionType == ModuleActionType.SetDefinition)
            {
                string key = moduleAction.ActionDefinition.ToLower();
                if (application.Definitions.ContainsKey(key) && application.Definitions[key] is PromptBuilder)
                    PromptAutoBinder.AutoBind(moduleAction.ActionValue, voiceTalentName);
            }
        }
    }
    public class ModuleCaseBindableComponent : BindableComponent
    {
        public ModuleCaseBindableComponent(ModuleComponent moduleComponent) : base(moduleComponent)
        {
        }
        public override void AutoBind(Application application, VoiceModule voiceModule, string voiceTalentName)
        {
            ModuleCase moduleCase = ModuleComponent as ModuleCase;
            foreach (ConditionBlock when in moduleCase.When)
                BindableComponentFactory.Create(when).AutoBind(application, voiceModule, voiceTalentName);

            if (moduleCase.Otherwise != null)
            {
                foreach (ModuleComponent component in moduleCase.Otherwise)
                    BindableComponentFactory.Create(component).AutoBind(application, voiceModule, voiceTalentName);
            }
        }
    }
    public class QuestionBindableComponent : BindableComponent
    {
        public QuestionBindableComponent(ModuleComponent moduleComponent) : base(moduleComponent)
        {
        }
        public override void AutoBind(Application application, VoiceModule voiceModule, string voiceTalentName)
        {
            Question question = ModuleComponent as Question;
            PromptAutoBinder.AutoBind(question.QuestionPrompt, voiceTalentName);

            if (question.HoldPrompt != null)
                PromptAutoBinder.AutoBind(question.HoldPrompt, voiceTalentName);

            if (question.ReadyPrompt != null)
                PromptAutoBinder.AutoBind(question.ReadyPrompt, voiceTalentName);

            if (question.PardonMe != null)
                PromptAutoBinder.AutoBind(question.PardonMe, voiceTalentName);
        }
    }
    public class StatementBindableComponent : BindableComponent
    {
        public StatementBindableComponent(ModuleComponent moduleComponent) : base(moduleComponent)
        {
        }
        public override void AutoBind(Application application, VoiceModule voiceModule, string voiceTalentName)
        {
            Statement statement = ModuleComponent as Statement;
            PromptAutoBinder.AutoBind(statement.Prompts, voiceTalentName);
        }
    }
    public class TransferBindableComponent : BindableComponent
    {
        public TransferBindableComponent(ModuleComponent moduleComponent) : base(moduleComponent)
        {
        }
        public override void AutoBind(Application application, VoiceModule voiceModule, string voiceTalentName)
        {
            Transfer transfer = ModuleComponent as Transfer;
            PromptAutoBinder.AutoBind(transfer.Intro, voiceTalentName);
            PromptAutoBinder.AutoBind(transfer.Music, voiceTalentName);
            PromptAutoBinder.AutoBind(transfer.Whisper, voiceTalentName);
            PromptAutoBinder.AutoBind(transfer.Presence, voiceTalentName);
            PromptAutoBinder.AutoBind(transfer.IvrNavigation, voiceTalentName);
            PromptAutoBinder.AutoBind(transfer.PostAccept, voiceTalentName);
        }
    }
}
