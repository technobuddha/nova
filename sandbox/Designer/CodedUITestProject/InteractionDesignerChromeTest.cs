
//using System.Windows.Forms;
using Microsoft.VisualStudio.TestTools.UITesting;
using Microsoft.VisualStudio.TestTools.UnitTesting;


namespace CodedUITestProject
{
    /* Test case should be derived from base fixture class SeleniumTestBase;
     * App.config contains adjustable browser/platform configurations for testing (supportedBrowsers section);
     * Derived tests will be run sequentially on all defined browsers;
     * Use property ignore='true' to skip specified configuration;
     */
    [CodedUITest]
    [DeploymentItem("chromedriver.exe")]
    public class InteractionDesignerChromeTest : BrowserIndependantTestMethods<OpenQA.Selenium.Chrome.ChromeDriver>
    {
        public InteractionDesignerChromeTest()
            : base()
        {
            //OpenQA.Selenium.IWebDriver chrome = new OpenQA.Selenium.Chrome.ChromeDriver(Environment.CurrentDirectory);
        }

    }
}
