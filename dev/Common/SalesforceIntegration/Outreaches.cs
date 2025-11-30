using Eliza.Nova.Common.NovaDataAccess.Applications;
using Eliza.Nova.Common.NovaDataAccess.Programs;
using Eliza.CloudX.SalesforceDataAccess.SalesforceDaLib;
using Eliza.CloudX.SalesforceDataAccess.SalesforceDaLib.SforceService;
using System;
using System.Text;

namespace Eliza.Nova.Common.SalesforceIntegration
{
    public static class Outreaches
    {
        private static string InvalidName(string sourceType, string sourceName, string parentType, string expectedName, string salesforceName)
        {
	        if (salesforceName.Length > 0)
	        {
		        string invalidName = !String.IsNullOrWhiteSpace(expectedName)
			        ? String.Format("{0} {1} does not belong to {2} {3}.", sourceType, sourceName, parentType, expectedName)
			        : String.Format("{0} {1} does not belong to any {2}.", sourceType, sourceName, parentType);
					invalidName += String.Format(" In Salesforce it belongs to {0} {1}.", parentType, salesforceName);
					return invalidName;
	        }
	        else
					return String.Format(" {0} {1} does not exist in Salesforce.", sourceType, sourceName);

        }

        /// <summary>
        /// Returns a boolean indicating whether or the specified outreach exists in salesforce
        /// </summary>
        /// <param name="outreachName">name of outreach</param>
        /// <param name="programName">program name that outreach belongs to</param>
        /// <param name="customerName">customer name that program belongs to</param>
        /// <returns></returns>
        public static string OutreachExistsInSalesforce(string outreachName, string programName, string customerName)
        {
            StringBuilder sb = new StringBuilder();

            SalesforceDa salesforceDa = new SalesforceDa();
            string queryString = string.Format("Select Id, Acronym__c, ProgramAcronym__c, Customer_Name__c from Outreach__c where Acronym__c = '{0}'", outreachName);

            Outreach__c outReach = salesforceDa.TrySingle<Outreach__c>(queryString);

            if (outReach != null)
            {
                if (String.Compare(outReach.ProgramAcronym__c, programName, true) != 0)
                {
                    sb.AppendLine(InvalidName("Application", outreachName, "program", programName, outReach.ProgramAcronym__c));

                    if ((outReach.Customer_Name__c.Length > 0) && (String.Compare(outReach.Customer_Name__c, customerName, true) != 0))
                        sb.AppendLine(InvalidName("Application", outreachName, "customer", customerName, outReach.Customer_Name__c));
                }

                else if (String.Compare(outReach.Customer_Name__c, customerName, true) != 0)
                    sb.AppendLine(InvalidName("Application", outreachName, "customer", customerName, outReach.Customer_Name__c));
            }
            else
            {
                sb.AppendLine(InvalidName("Application", outreachName, String.Empty, String.Empty, String.Empty));
                string programQueryString = string.Format("Select Acronym__c, Customer__c from Program__c where Acronym__c = '{0}'", programName);
                Program__c program = salesforceDa.TrySingle<Program__c>(programQueryString);

                if (program != null)
                {
                    string customerQueryString = String.Format("Select Name from Customer__c where id = '{0}'", program.Customer__c);
                    Customer__c customer = salesforceDa.TrySingle<Customer__c>(customerQueryString);

                    if (String.Compare(program.Acronym__c, programName, true) != 0)
                    {
                        if ((customer != null) && (String.Compare(customer.Name, customerName, true) != 0))
                            sb.AppendLine(InvalidName("Program", programName, "customer", customerName, customer.Name));
                        else
                        {
                            sb.AppendLine(InvalidName("Program", programName, "customer", customerName, String.Empty));
	                         if (String.IsNullOrWhiteSpace(customerName))
		                        sb.AppendLine($"Application {outreachName} does not belong to any customer.");
									 else
                              sb.AppendLine(InvalidName("Customer", customerName, String.Empty, String.Empty, String.Empty));
                        }
                    }
                    else
                    {
	                    if (String.IsNullOrWhiteSpace(customerName))
		                    sb.AppendLine($"Application {outreachName} does not belong to any customer.");
	                    else if ((customer == null) || String.Compare(customer.Name, customerName, true) != 0)
		                    sb.AppendLine(InvalidName("Customer", customerName, String.Empty, String.Empty, String.Empty));
                    }
                }
                else
                {
                    sb.AppendLine(InvalidName("Program", programName, String.Empty, String.Empty, String.Empty));
                    if (!String.IsNullOrWhiteSpace(customerName))
                    {
                        string customerQueryString = String.Format("Select Name from Customer__c where name = '{0}'", customerName);
                        Customer__c customer = salesforceDa.TrySingle<Customer__c>(customerQueryString);
                        if (customer == null)
                            sb.AppendLine(InvalidName("Customer", customerName, String.Empty, String.Empty, String.Empty));
                    }
                    else
		                sb.AppendLine($"Application {outreachName} does not belong to any customer.");
                }
            }
            return sb.ToString();
        }
        /// <summary>
        /// Returns a boolean indicating whether or the specified outreach exists in salesforce
        /// </summary>
        /// <param name="outreachId">id of outreach</param>
        /// <returns></returns>
        public static string OutreachExistsInSalesforce(int outreachId, int programId)
        {
            string outreachExists = String.Empty;
            string outreachName = ApplicationDataAccess.Name(outreachId);
            string programName = ProgramDataAccess.GetProgramName(programId);
            string customerName = ProgramDataAccess.GetCustomerName(programId);

            return OutreachExistsInSalesforce(outreachName, programName, customerName);
        }
    }
}
