using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Eliza.Nova.Common.ApplicationContentTests.UnitTests
{
	[TestClass]
	public class ImportTests
	{
//		private	readonly string	script1	= 
//@"[If(DIABETES_HH_HBA1C_FLAG AND DIABETES_HH_EYEEXAM_FLAG AND DIABETES_HH_NEPH_FLAG = INFORM OR NOGAP)
//[Note These folks are in the “inform” group and will hear more in-depth information rather than light touch reminders.]
//[If(Control) This call offers support for our members who may have diabetes. ]
//[If(Otherwise)
//[If(High EEI Score) At <Greeting>, we believe diabetes shouldn’t get in the way of you living your life. So we’re here to help our members with diabetes be at their best. ]
//[If(Medium EEI Score) At <Greeting>, we believe diabetes shouldn’t get in the way of you living your life. So we’re doing what we can to help our members take control of their diabetes. ]
//[If(Low EEI Score) We’re here to help make life a little easier for our members with diabetes. We’ll make this quick.]]]
//[Q(Screener_Diabetes) To be sure this will be helpful, please tell me yes or no, have you ever been told by a doctor that you have diabetes?
//[PM_Internal Pardon me, please say yes or no, have you ever been told by a doctor that you have diabetes? ]
//[Display_Text(2:2) Diabetes - Have you ever been told you have diabetes? ][Sem(yesno) YES|NO] [Sem(signal) MSG|AMD] [Grammar HaveWereYou][PM_Grammar HaveWereYou]]
//[R(Screener_Diabetes:Yes) Okay. [Go_To Remind – A1C]]
//[DR(Screener_Diabetes:No) Okay. [Q(Borderline_Diabetes) Have you ever been told you have ‘mild diabetes’, ‘borderline diabetes’, or ‘a touch of sugar’?
//[PM_Internal Pardon me, please say yes or no, have you ever been told you have ‘mild diabetes’, ‘borderline diabetes’, or ‘a touch of sugar’? ]
//[Display_Text(3:3) Borderline Diabetes - Have you been told you have borderline diabetes? ][Sem(yesno) YES|NO][Grammar HaveWereYou][PM_Grammar HaveWereYou]]
//[R(Borderline_Diabetes:Yes) All right. [Go_To Remind – A1C]]
//[DR(Borderline_Diabetes:No) All right. We’re calling so we can help our members with diabetes. If you are interested in this information, please feel free to stay on the line. On this call, we will be speaking to you as if you have diabetes. And if you have any questions about your health, please reach out to your doctor. [Go_To Remind – A1C]]]";


		[TestMethod]
		public void Import_ScriptMaster()
		{
			//ScriptImporter scriptMaster = new ScriptImporter(script1);
			//List<ModuleComponent> components	= scriptMaster.ScriptMasterParse();
		}
	}

}
