using AngleSharp.Dom;
using AngleSharp.Dom.Html;
using AngleSharp.Html;
using AngleSharp.Parser.Html;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.CustomerDoc.DocumentComponents;
using Eliza.CustomerDoc.FlowComponents;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Web;

namespace Eliza.CustomerDoc
{
    public class EmailAppCustomerDocSource : CustomerDocSource
    {
        public EmailAppCustomerDocSource(HttpContext httpContext, Application application, ICustomerDocumentFactory customerDocumentFactory, int versionNumber) : base(httpContext, application, customerDocumentFactory, versionNumber)
        {
        }
        protected override void AddModules()
        {
            foreach (FlowComponent flowComponent in FlowComponents)
            {
                foreach (KeyValuePair<FlowComponent, string> kvp in flowComponent.BuildReferencedModulesList())
                {
                    GoToFlowComponent goTo = kvp.Key as GoToFlowComponent;
                    if (goTo != null)
                    {
                        if ((ReferencedModules.ContainsKey(kvp.Value) == false) && (ApplicationModules.ContainsValue(kvp.Value) == true))
                            ReferencedModules.Add(kvp.Value, kvp.Key);
                    }
                }
            }
        }

        private string ModifyEmailHtml(string moduleName, string originalHtml)
        {
            string modifiedHtml = String.Empty;
            HtmlParser parser = new HtmlParser();
            IHtmlDocument parsedHtmlDocument = parser.Parse(originalHtml);  //parse original Html

            // Put border around dynamic variables
            IHtmlCollection<IElement> dynamicVariableSelector = parsedHtmlDocument.QuerySelectorAll("span.elizadynvar");
            foreach (IElement item in dynamicVariableSelector)
            {
                item.SetAttribute("style", "border: 1px solid orange;");
            }

            // Remove dynamic content title
            IHtmlCollection<IElement> titleSelector = parsedHtmlDocument.QuerySelectorAll("div.elizadyncontent-title");
            foreach (IElement item in titleSelector)
            {
                item.Remove();
            }
            // Get all dynamic content boxes
            IHtmlCollection<IElement> contentBoxesSelector = parsedHtmlDocument.QuerySelectorAll("div.elizadyncontent_boxes");
            foreach (IElement boxes in contentBoxesSelector)
            {
                IHtmlCollection<IElement> contentBoxSelector = parsedHtmlDocument.QuerySelectorAll("div.elizadyncontent_box");
                foreach (IElement box in contentBoxSelector)
                {
                    IHtmlCollection<IElement> rulesSelector = box.QuerySelectorAll("div.elizadyncontent_rules");
                    foreach (IElement rule in rulesSelector)
                    {
                        StringBuilder sb = new StringBuilder();
                        if (rule.InnerHtml.Contains("otherwise_rule") == false)
                        {
                            // remove rule and insert a displayable version of the condition at beginning of content box
                            Condition condition = BasicSerializer.DeserializeFromJson<Condition>(rule.InnerHtml);
                            sb.Append("[ If (");
                            sb.Append(GetConditionDisplayableText(condition));
                            sb.Append(" ) ]");
                        }
                        else
                            sb.Append("[ Otherwise ]");

                        IElement div = parsedHtmlDocument.CreateElement("div");
                        div.SetAttribute("style", "color: orange;font-size: 12px;font-style: italic;font-family: Arial, Helvetica, sans-serif;");
                        div.TextContent = sb.ToString();
                        box.InsertBefore(div, box.ChildNodes[0]);
                        rule.Remove();
                    }
                }
                boxes.SetAttribute("style", "border: 1px solid orange;");
            }
           
            IElement tbodySelector = parsedHtmlDocument.QuerySelector("body");
            if(tbodySelector != null)
                modifiedHtml = tbodySelector.InnerHtml;

            return modifiedHtml;
        }

        private string GetConditionDisplayableText(Condition condition)
        {
            string displayableText = String.Empty;

            ConditionDisplayableValue c = new ConditionDisplayableValue();

            if (condition is ConditionExpression)
                displayableText = c.GetConditionExpressionContent(condition as ConditionExpression, false, false);

            else if (condition is ConditionGroup)
            {
                List<string> displayableTexts = c.GetConditionGroupContent(condition as ConditionGroup, false, false);
                bool firstTimeThru = true;
                foreach(string s in displayableTexts)
                {
                    if (firstTimeThru == false)
                    {
                        if ((condition as ConditionGroup).ConditionConjunction == ConditionConjunction.AND)
                            displayableText += " and ";
                        else if ((condition as ConditionGroup).ConditionConjunction == ConditionConjunction.OR)
                            displayableText += " or ";
                    }
                    displayableText += s;
                    firstTimeThru = false;
                }
            }
#if OLD

            if (condition is ConditionExpression)
                displayableText = GetConditionExpressionDisplayableString(condition as ConditionExpression);

            else if (condition is ConditionGroup)
                displayableText = GetConditionGroupDisplayableString(condition as ConditionGroup);
#endif
            return displayableText;
        }


#if JC
             private string GetFormattedValue(string value)
        {
            //Check if numeric and if so then don't use quotes
            double doubleVal;
            string v = double.TryParse(value, out doubleVal) ? value : String.Format("'{0}'", value);

            return v;
        }
        public string GetConditionGroupDisplayableString(ConditionGroup condition)
        {
            bool multipleExprs = false;
            string displayable = String.Empty;
            foreach (Condition c in condition.Conditions)
            {
                if (multipleExprs)
                {
                    switch (condition.ConditionConjunction)
                    {
                        case ConditionConjunction.AND: displayable += " and "; break;
                        case ConditionConjunction.OR: displayable += " or "; break;
                    }
                }
                displayable += GetConditionDisplayableText(c);
                multipleExprs = true;
            }
            return displayable;
        }
        private string GetConditionExpressionDisplayableString(ConditionExpression condition)
        {
            string displayable = String.Empty;
            string conditionVariable = condition.ConditionVariable.ToString();
            if (condition.ConditionVariable.StartsWith("User ") || condition.ConditionVariable.StartsWith("System ") || condition.ConditionVariable.StartsWith("Question "))
            {
                int spaceIndex = condition.ConditionVariable.ToString().IndexOf(' ');
                conditionVariable = condition.ConditionVariable.ToString().Substring(spaceIndex + 1);
            }
       
            switch (condition.ConditionOperator)
            {
                case ConditionOperator.IS:
                    {
                        if (condition.ConditionValues == null || condition.ConditionValues.Count == 0)
                            throw new Exception("Operator IS must have one or more values");

                        if (condition.ConditionValues.Count > 1)
                        {
                            displayable += "(";

                            bool first = true;
                            foreach (String value in condition.ConditionValues)
                            {
                                if (!first) displayable += " or ";

                                displayable += String.Format("{0} = {1}", conditionVariable, GetFormattedValue(value));
                                first = false;
                            }

                            displayable += ")";
                        }
                        else
                        {
                            displayable += String.Format("{0} = {1}", conditionVariable, GetFormattedValue(condition.ConditionValues[0]));
                        }
                        break;
                    }

                case ConditionOperator.ISNOT:
                    {
                        if (condition.ConditionValues == null || condition.ConditionValues.Count != 1)
                            throw new Exception("Operator ISNOT must have exactly one value");

                        displayable += String.Format("{0} = {1}", conditionVariable, GetFormattedValue(condition.ConditionValues[0]));
                        break;
                    }

                case ConditionOperator.GREATERTHAN:
                    {
                        if (condition.ConditionValues == null || condition.ConditionValues.Count != 1)
                            throw new Exception("Operator GREATERTHAN must have exactly one value");

                        displayable += String.Format("{0} > {1}", conditionVariable, GetFormattedValue(condition.ConditionValues[0]));
                        break;
                    }

                case ConditionOperator.GREATERTHANOREQUALTO:
                    {
                        if (condition.ConditionValues == null || condition.ConditionValues.Count != 1)
                            throw new Exception("Operator GREATERTHANOREQUALTO must have exactly one value");

                        displayable += String.Format("{0} >= {1}", conditionVariable, GetFormattedValue(condition.ConditionValues[0]));
                        break;
                    }

                case ConditionOperator.LESSTHAN:
                    {
                        if (condition.ConditionValues == null || condition.ConditionValues.Count != 1)
                            throw new Exception("Operator LESSTHAN must have exactly one value");

                        displayable += String.Format("{0} < {1}", conditionVariable, GetFormattedValue(condition.ConditionValues[0]));
                        break;
                    }

                case ConditionOperator.LESSTHANOREQUALTO:
                    {
                        if (condition.ConditionValues == null || condition.ConditionValues.Count != 1)
                            throw new Exception("Operator LESSTHANOEQUALTO must have exactly one value");

                        displayable += String.Format("{0} <= {1}", conditionVariable, GetFormattedValue(condition.ConditionValues[0]));
                        break;
                    }

                case ConditionOperator.EMPTY:
                    {
                        if (condition.ConditionValues != null && condition.ConditionValues.Count != 0)
                            throw new Exception("Operator EMPTY can not have values");

                        displayable += String.Format("({0} is '' or {0} is null or {0} is undefined)", conditionVariable, conditionVariable, conditionVariable);
                        break;
                    }

                case ConditionOperator.NOTEMPTY:
                    {
                        if (condition.ConditionValues != null && condition.ConditionValues.Count != 0)
                            throw new Exception("Operator NOTEMPTY can not have values");

                        displayable += String.Format("({0} is not '' and {0} is not null and {0} is not undefined)", conditionVariable, conditionVariable, conditionVariable);
                        break;
                    }

                case ConditionOperator.ISOPEN:
                    {
                        if (condition.ConditionValues != null && condition.ConditionValues.Count != 0)
                            throw new Exception("Operator ISOPEN can not have values");

                        displayable += "!" + conditionVariable;
                        break;
                    }

                case ConditionOperator.ISCLOSED:
                    {
                        if (condition.ConditionValues != null && condition.ConditionValues.Count != 0)
                            throw new Exception("Operator ISCLOSED can not have values");

                        displayable += "!" + conditionVariable;
                        break;
                    }
            }

            return displayable;
        }
#endif
        protected override void BuildContentByLanguage(string language)
        {
            char[] trimChars = { '[', ']' };

            foreach (KeyValuePair<string, FlowComponent> kvp in ReferencedModules)
            {
                FlowComponent flowComponent = kvp.Value;
                if (flowComponent != null)
                {
                    if (flowComponent is GoToFlowComponent)
                    {
                        // foreach GoToFlowComponent in referenced modules
                        GoToFlowComponent gtfc = flowComponent as GoToFlowComponent;
                        GoTo goTo = gtfc.GetModuleComponent() as GoTo;
                        EmailModule emailModule = goTo.Target.Module as EmailModule;
                        string html = emailModule.HtmlContent[language];
                        if (String.IsNullOrEmpty(html) == false)
                        {
                            string moduleName = String.Empty;
                            string html2 = String.Empty;
                            if (ReferencedModules.Count > 1)
                            {
                                StringBuilder sb = new StringBuilder();
                                sb.Append(goTo.Target.Module.Name.Trim(trimChars));
                                sb.Append("(");
                                sb.Append(language);
                                sb.Append(")");
                                moduleName = sb.ToString();
                                html2 = "<p><center>" + moduleName + "</center></p>";
                            }
                            html2 += ModifyEmailHtml(moduleName, html);

                            CustomerDocParagraphs paragraphs = new CustomerDocParagraphs();
                            CustomerDocParagraph paragraph = new CustomerDocParagraph();
                            paragraph.Runs.Add(new CustomerDocRun(String.Empty, html2));
                            paragraphs.Add(paragraph);
                            CustomerDocumentFactory.AppendContent(paragraphs);
                        }
                    }
                }
            }
        }

        protected override void BuildFlowPageByLanguage(ICustomerDocumentFactory customerDocumentFactory, string language)
        {
            return;
#if JC
            string languageSuffix = String.Format(" ({0})", language);
            string flowModuleStr = "Flow Module";
            char[] trimChars = { '[', ']' };

         //   CustomerDocumentFactory.AddModuleBookmarkReference(flowModuleStr + languageSuffix);

         //   foreach (string s in ReferencedModules.Keys)
         //       CustomerDocumentFactory.AddModuleBookmarkReference(s.Trim(trimChars) + languageSuffix);

            CustomerDocParagraph paragraph = new CustomerDocParagraph(0, new CustomerDocRun(DocxStyleFactory.TargetLabelRunStyle, flowModuleStr), String.Empty, false, true, false, false, 0, 80);
            paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.TargetLabelNoSpellCheckRunStyle, languageSuffix));
            CustomerDocParagraphs outputParagraphs = new CustomerDocParagraphs();
            outputParagraphs.Add(paragraph);
            CustomerDocumentFactory.AppendContent(outputParagraphs);

            for (int i = 0; i < FlowComponents.Count; i++)
            {
                outputParagraphs = FlowComponents[i].GetCustomerDocumentFlowContent(true, 0, false, language);
                CustomerDocumentFactory.AppendContent(outputParagraphs);
            }
            CustomerDocumentFactory.BreakPage();
#endif
        }

    }
}
