using Eliza.Nova.Common.ApplicationContent.Objects.Applications;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Reports
{
    public static class RecordingListGenerator
    {
        public static RecordingList GenerateRecordingList(SpeechApplication speechApplication, bool refresh, string voiceTalentOverrides = "")
        {
            RecordingList rl = new RecordingList(refresh, voiceTalentOverrides);
            rl.Process(speechApplication);

            return rl;
        }
    }
}
