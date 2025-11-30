//#define LOGGING
using System;
using System.Collections.Generic;
using System.Linq;
using Eliza.ElizaUsers.Core;
using System.Data;
using System.Threading.Tasks;
using Eliza.CloudX.AmazonWebServices.AwsDataAccess;
using Eliza.Shared;
using System.Text.RegularExpressions;
using System.Text;

namespace Eliza.Services.EmailProvider.ExactTarget
{
	public class ExactTargetHelper
	{
        #region private S3 properties
        private const string EXACT_BUCKET = ".exacttarget.elizacorp.com";
        private const string EXACT_DIRECTORY = "TriggeredSendDefinition";
        private const string EXACT_ACTIVE_DIRECTORY = "ActiveTriggeredSends";
        private const string EXACT_PREFIX = "TriggeredSends";
        #endregion
		static double timeOffset = 6;
		private static object ETSyncLock = new object();
		
		/// <summary>
		/// Initializes a new instance of the <see cref="ExactTargetHelper"/> class.
		/// </summary>
		public ExactTargetHelper()
		{
		}
		/// <summary>
		/// Tests the provider connection.
		/// </summary>
		/// <returns></returns>
		public static ExactTargetStatus TestProviderConnection()
		{
			string oreallStatus;
			string oreallStatusMessage;
			string requestID;

			using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
			{
				soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
				soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;


				ExactTargetWebReference.SystemStatusResult[] results = soapClient.GetSystemStatus(new ExactTargetWebReference.SystemStatusOptions(), out oreallStatus, out oreallStatusMessage, out requestID);

				if (results.Length != 1)
				{
					throw new Exception("Unexpected number of results returned. Count: " + results.Length + ". " + results.ToString());
				}

				ExactTargetStatus status = new ExactTargetStatus(oreallStatus, oreallStatusMessage);

				return status;
			}
		}
		/// <summary>
		/// Creates the subscriber list.
		/// </summary>
		/// <param name="listName">Name of the list.</param>
        //static int CreateSubscriberList(string listName, int subAccount)
        //{
        //    ExactTargetWebReference.List list = new ExactTargetWebReference.List();
        //    list.Description = listName;
        //    list.ListName = listName;

        //    if (default(int) != subAccount)
        //    {
        //        ExactTargetWebReference.ClientID clientId = new ExactTargetWebReference.ClientID();
        //        clientId.ID = subAccount;
        //        clientId.IDSpecified = true;
        //        list.Client = clientId;
        //    }

        //    ExactTargetWebReference.CreateOptions options = new ExactTargetWebReference.CreateOptions();

        //    ExactTargetWebReference.APIObject[] objects = new ExactTargetWebReference.APIObject[] { list };
        //    string reqID;
        //    string status;

        //    // If successful, results should be a 1-dimensional array    
        //    // consisting of a List object with the ID variable populated?
        //    using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
        //    {
        //        soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
        //        soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

        //        ExactTargetWebReference.CreateResult[] results = soapClient.Create(options, objects, out reqID, out status);

        //        if (status.ToUpper() != "OK")
        //        {
        //            string error = String.Format("CreateSubscriberList: '{1}'. {0}\tStatus: '{2}'. {0}\tRequestID: '{3}'. {0}\tListID: '{4}'. {0}\tErrorCode: '{5}'. {0}\tStatusMessage: '{6}'.", Environment.NewLine, listName, status, reqID, results[0].NewID, results[0].ErrorCode, results[0].StatusMessage);
        //            Logging.Log(error,1);
        //            //NocAlertHelper.CreateNocAlert(NocAlerts.NocAlertsClientLib.Severity.Error, -1, "Create Subscriber List Error", error);
        //        }
        //        else if (results.Length != 1)
        //        {
        //            string error = String.Format("CreateSubscriberList: '{1}'. {0}\tStatus: '{2}'. {0}\tRequestID: '{3}'. {0}\tListID: '{4}'. {0}\tInvalid number of results returned. {5} results returned instead of 1.", Environment.NewLine, listName, status, reqID, results[0].NewID, results.Length);
        //            Logging.Log(error,1);
        //            //NocAlertHelper.CreateNocAlert(NocAlerts.NocAlertsClientLib.Severity.Error, -1, "Create Subscriber List Error", error);
        //        }

        //        return results[0].NewID;
        //    }
        //}
		/// <summary>
		/// Creates the triggered send definition.
		/// </summary>
		/// <param name="emailTemplateName">Name of the email template.</param>
		/// <param name="classificationName">Name of the classification.</param>
		private static bool CreateTriggeredSendDefinition(ExactTarget.TriggeredSendDefinition triggeredSend, string classificationName, int subAccount)
		{
			ExactTargetWebReference.TriggeredSendDefinition def = new ExactTargetWebReference.TriggeredSendDefinition();
			bool bCreated = true;
			if (default(int) != subAccount)
			{
				ExactTargetWebReference.ClientID clientId = new ExactTargetWebReference.ClientID();
				clientId.ID = subAccount;
				clientId.IDSpecified = true;
				def.Client = clientId;
			}

			def.CustomerKey = triggeredSend.TriggredSendDefinitionName;
			def.Name = triggeredSend.TriggredSendDefinitionName;
			def.Description = triggeredSend.TriggredSendDefinitionInfo;
			def.IsWrapped = true; //Specifies that email contains links to be tracked
			def.IsWrappedSpecified = true;


			//To allow addition of subscribers to a list so they can be retrieved later.
            //def.List = new ExactTargetWebReference.List();
            //def.List.ID = CreateSubscriberList(triggeredSend.TriggredSendDefinitionName, subAccount);
            //def.List.IDSpecified = true;
            //def.AutoAddSubscribers = true;
            //def.AutoAddSubscribersSpecified = true;
            //def.AutoUpdateSubscribers = true;
            //def.AutoUpdateSubscribersSpecified = true;

			//Multi-prat MIME
			def.IsMultipart = true;
			def.IsMultipartSpecified = true;

			//Specify Email Template by ID
			int emailID = GetEmailID(triggeredSend.TemplateName);
			ExactTargetWebReference.Email email = new ExactTargetWebReference.Email();
			email.ID = emailID;
			email.IDSpecified = true;
			def.Email = email;

			//Specify Send Classification by ID
			string classID = GetSendClassificationID(classificationName);
			ExactTargetWebReference.SendClassification sc = new ExactTargetWebReference.SendClassification();
			sc.ObjectID = classID;
			def.SendClassification = sc;

			ExactTargetWebReference.CreateOptions options = new ExactTargetWebReference.CreateOptions();
			ExactTargetWebReference.SaveOption option = new ExactTargetWebReference.SaveOption();

			option.SaveAction = ExactTargetWebReference.SaveAction.UpdateAdd;
			option.PropertyName = "*";
			options.SaveOptions = new ExactTargetWebReference.SaveOption[] { option };

			string scRequestID;
			string scStatus = "Not set";

			using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
			{
				soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
				soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

				ExactTargetWebReference.CreateResult[] scResults = soapClient.Create(options, new ExactTargetWebReference.APIObject[] { def }, out scRequestID, out scStatus);

				if (scStatus.ToUpper() == "OK")
				{
					def.TriggeredSendStatus = ExactTargetWebReference.TriggeredSendStatusEnum.Active;
					def.TriggeredSendStatusSpecified = true;
					ExactTargetWebReference.UpdateResult[] scResultsUpdate = soapClient.Update(new ExactTargetWebReference.UpdateOptions(), new ExactTargetWebReference.APIObject[] { def }, out scRequestID, out scStatus);

					string trigSendID = scResults[0].NewObjectID;

					if (scStatus.ToUpper() != "OK")
					{
						bCreated = false;
						string error = String.Format("CreateTriggeredSendDefinition Update: '{1}'. {0}\tStatus: '{2}'. {0}\tRequestID: '{3}'. {0}\tTrigSendID: '{4}'. {0}\tErrorCode: '{5}'. {0}\tStatusMessage: '{6}'.", Environment.NewLine, triggeredSend.TriggredSendDefinitionInfo, scStatus, scRequestID, scResults[0].NewObjectID, scResults[0].ErrorCode, scResults[0].StatusMessage);
						Logging.Log(error, 1);
						//NocAlertHelper.CreateNocAlert(NocAlerts.NocAlertsClientLib.Severity.Error, -1, "Triggered Send Error", error);
					}
					
				}
				else
				{
					bCreated = false;
					string error = String.Format("CreateTriggeredSendDefinition Create: '{1}'. {0}\tStatus: '{2}'. {0}\tRequestID: '{3}'. {0}\tTrigSendID: '{4}'. {0}\tErrorCode: '{5}'. {0}\tStatusMessage: '{6}'.", Environment.NewLine, triggeredSend.TriggredSendDefinitionInfo, scStatus, scRequestID, scResults[0].NewObjectID, scResults[0].ErrorCode, scResults[0].StatusMessage);
					Logging.Log(error, 1);
					//NocAlertHelper.CreateNocAlert(NocAlerts.NocAlertsClientLib.Severity.Error, -1, "Triggered Send Error", error);
				}
			}
			return bCreated;
		}
		private static bool CreateTriggeredSendDefinition(ExactTarget.TriggeredSendDefinition triggeredSend, string classificationName, int subAccount, IDictionary<string, string> exactTargetError)
		{
			ExactTargetWebReference.TriggeredSendDefinition def = new ExactTargetWebReference.TriggeredSendDefinition();
			bool bCreated = true;
			if (default(int) != subAccount)
			{
				ExactTargetWebReference.ClientID clientId = new ExactTargetWebReference.ClientID();
				clientId.ID = subAccount;
				clientId.IDSpecified = true;
				def.Client = clientId;
			}

			def.CustomerKey = triggeredSend.TriggredSendDefinitionName;
			def.Name = triggeredSend.TriggredSendDefinitionName;
			def.Description = triggeredSend.TriggredSendDefinitionInfo;
			def.IsWrapped = true; //Specifies that email contains links to be tracked
			def.IsWrappedSpecified = true;


			//To allow addition of subscribers to a list so they can be retrieved later.
            //def.List = new ExactTargetWebReference.List();
            //def.List.ID = CreateSubscriberList(triggeredSend.TriggredSendDefinitionName, subAccount);
            //def.List.IDSpecified = true;
            //def.AutoAddSubscribers = true;
            //def.AutoAddSubscribersSpecified = true;
            //def.AutoUpdateSubscribers = true;
            //def.AutoUpdateSubscribersSpecified = true;

			//Multi-prat MIME
			def.IsMultipart = true;
			def.IsMultipartSpecified = true;

			//Specify Email Template by ID
			int emailID = GetEmailID(triggeredSend.TemplateName);
			ExactTargetWebReference.Email email = new ExactTargetWebReference.Email();
			email.ID = emailID;
			email.IDSpecified = true;
			def.Email = email;

			//Specify Send Classification by ID
			string classID = GetSendClassificationID(classificationName);
			ExactTargetWebReference.SendClassification sc = new ExactTargetWebReference.SendClassification();
			sc.ObjectID = classID;
			def.SendClassification = sc;

			ExactTargetWebReference.CreateOptions options = new ExactTargetWebReference.CreateOptions();
			ExactTargetWebReference.SaveOption option = new ExactTargetWebReference.SaveOption();

			option.SaveAction = ExactTargetWebReference.SaveAction.UpdateAdd;
			option.PropertyName = "*";
			options.SaveOptions = new ExactTargetWebReference.SaveOption[] { option };

			string scRequestID;
			string scStatus = "Not set";

			using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
			{
				soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
				soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

				ExactTargetWebReference.CreateResult[] scResults = soapClient.Create(options, new ExactTargetWebReference.APIObject[] { def }, out scRequestID, out scStatus);

				if (scStatus.ToUpper() == "OK")
				{
					def.TriggeredSendStatus = ExactTargetWebReference.TriggeredSendStatusEnum.Active;
					def.TriggeredSendStatusSpecified = true;
					ExactTargetWebReference.UpdateResult[] scResultsUpdate = soapClient.Update(new ExactTargetWebReference.UpdateOptions(), new ExactTargetWebReference.APIObject[] { def }, out scRequestID, out scStatus);

					string trigSendID = scResults[0].NewObjectID;
					
					if (scStatus.ToUpper() != "OK")
					{
						bCreated = false;
						string error = String.Format("CreateTriggeredSendDefinition Update: '{1}'. {0}\tStatus: '{2}'. {0}\tRequestID: '{3}'. {0}\tTrigSendID: '{4}'. {0}\tErrorCode: '{5}'. {0}\tStatusMessage: '{6}'.", Environment.NewLine, triggeredSend.TriggredSendDefinitionInfo, scStatus, scRequestID, scResults[0].NewObjectID, scResults[0].ErrorCode, scResults[0].StatusMessage);
						Logging.Log(error, 1);
						exactTargetError.Add("State", "SoapClient Update");
						exactTargetError.Add("CreateTriggerUpdate", triggeredSend.TriggredSendDefinitionInfo);
						exactTargetError.Add("Status", scStatus);
						exactTargetError.Add("RequestID", scResultsUpdate.ToString());
						if (!string.IsNullOrEmpty(scResultsUpdate[0].ErrorCode.ToString()))
							exactTargetError.Add("ErrorCode", scResultsUpdate[0].ErrorCode.ToString());
						if (!string.IsNullOrEmpty(scResultsUpdate[0].StatusMessage.ToString()))
							exactTargetError.Add("StatusMessage", scResultsUpdate[0].StatusMessage.ToString());

						//NocAlertHelper.CreateNocAlert(NocAlerts.NocAlertsClientLib.Severity.Error, -1, "Triggered Send Error", error);
					}

				}
				else
				{
					bCreated = false;
					string error = String.Format("CreateTriggeredSendDefinition Create: '{1}'. {0}\tStatus: '{2}'. {0}\tRequestID: '{3}'. {0}\tTrigSendID: '{4}'. {0}\tErrorCode: '{5}'. {0}\tStatusMessage: '{6}'. {0}\triggeredId: '{7}'", Environment.NewLine, triggeredSend.TriggredSendDefinitionInfo, scStatus, scRequestID, scResults[0].NewObjectID, scResults[0].ErrorCode, scResults[0].StatusMessage, triggeredSend.TriggredSendDefinitionName);
					Logging.Log(error, 1);
					exactTargetError.Add("State", "SoapClient Create");
					exactTargetError.Add("CreateTriggerCreate", triggeredSend.TriggredSendDefinitionInfo);
					exactTargetError.Add("Status", scStatus);
					exactTargetError.Add("RequestID", scRequestID.ToString());
					if (!string.IsNullOrEmpty(scResults[0].ErrorCode.ToString()))
						exactTargetError.Add("ErrorCode", scResults[0].ErrorCode.ToString());
					if (!string.IsNullOrEmpty(scResults[0].StatusMessage.ToString()))
						exactTargetError.Add("StatusMessage", scResults[0].StatusMessage.ToString());
					if (!string.IsNullOrEmpty(scResults[0].NewObjectID))
						exactTargetError.Add("NewObjectLine", scResults[0].NewObjectID.ToString());
				}
			}
			return bCreated;
		}
		public static bool CreateTriggeredSendDefinition(ExactTarget.TriggeredSendDefinition triggeredSend, string classificationName, int subAccount, out string exactTargetError)
		{
			exactTargetError = string.Empty;
			ExactTargetWebReference.TriggeredSendDefinition def = new ExactTargetWebReference.TriggeredSendDefinition();
			bool bCreated = true;
			if (default(int) != subAccount)
			{
				ExactTargetWebReference.ClientID clientId = new ExactTargetWebReference.ClientID();
				clientId.ID = subAccount;
				clientId.IDSpecified = true;
				def.Client = clientId;
			}

			def.CustomerKey = triggeredSend.TriggredSendDefinitionName;
			def.Name = triggeredSend.TriggredSendDefinitionName;
			def.Description = triggeredSend.TriggredSendDefinitionInfo;
			def.IsWrapped = true; //Specifies that email contains links to be tracked
			def.IsWrappedSpecified = true;


			//To allow addition of subscribers to a list so they can be retrieved later.
            //Disable creating list whenever we create a new triggeredSend definition
            //To validate this part you need def.List.ID when it's genertated then use the if and search in the subaccount My List to get list id at ET
            //try
            //{
            //    def.List = new ExactTargetWebReference.List();
            //    def.List.ID = CreateSubscriberList(triggeredSend.TriggredSendDefinitionName, subAccount);
            //    def.List.IDSpecified = true;
            //    def.AutoAddSubscribers = true;
            //    def.AutoAddSubscribersSpecified = true;
            //    def.AutoUpdateSubscribers = true;
            //    def.AutoUpdateSubscribersSpecified = true;
            //}
            //catch (Exception e)
            //{
            //    exactTargetError = e.Message;
            //    return bCreated = false;
            //}

			//Multi-prat MIME
			def.IsMultipart = true;
			def.IsMultipartSpecified = true;

			//Specify Email Template by ID
			try
			{
				int emailID = GetEmailID(triggeredSend.TemplateName);
				ExactTargetWebReference.Email email = new ExactTargetWebReference.Email();
				email.ID = emailID;
				email.IDSpecified = true;
				def.Email = email;
			}
			catch (Exception e)
			{
				exactTargetError = e.Message;
				return bCreated = false;

			}

			//Specify Send Classification by ID
			try
			{
				string classID = GetSendClassificationID(classificationName);
				ExactTargetWebReference.SendClassification sc = new ExactTargetWebReference.SendClassification();
				sc.ObjectID = classID;
				def.SendClassification = sc;
			}
			catch (Exception e)
			{
				exactTargetError = e.Message;
				return bCreated = false;
			}

			ExactTargetWebReference.CreateOptions options = new ExactTargetWebReference.CreateOptions();
			ExactTargetWebReference.SaveOption option = new ExactTargetWebReference.SaveOption();

			option.SaveAction = ExactTargetWebReference.SaveAction.UpdateAdd;
			option.PropertyName = "*";
			options.SaveOptions = new ExactTargetWebReference.SaveOption[] { option };

			string scRequestID;
			string scStatus = "Not set";

			using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
			{
				soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
				soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

				ExactTargetWebReference.CreateResult[] scResults = soapClient.Create(options, new ExactTargetWebReference.APIObject[] { def }, out scRequestID, out scStatus);

				if (scStatus.ToUpper() == "OK")
				{
					def.TriggeredSendStatus = ExactTargetWebReference.TriggeredSendStatusEnum.Active;
					def.TriggeredSendStatusSpecified = true;
					ExactTargetWebReference.UpdateResult[] scResultsUpdate = soapClient.Update(new ExactTargetWebReference.UpdateOptions(), new ExactTargetWebReference.APIObject[] { def }, out scRequestID, out scStatus);

					string trigSendID = scResults[0].NewObjectID;

					if (scStatus.ToUpper() != "OK")
					{
						bCreated = false;
						exactTargetError = String.Format("CreateTriggeredSendDefinition Update: '{1}'. {0}\tStatus: '{2}'. {0}\tRequestID: '{3}'. {0}\tTrigSendID: '{4}'. {0}\tErrorCode: '{5}'. {0}\tStatusMessage: '{6}'.", Environment.NewLine, triggeredSend.TriggredSendDefinitionInfo, scStatus, scRequestID, scResults[0].NewObjectID, scResults[0].ErrorCode, scResults[0].StatusMessage);

					}
				}
				else
				{
					bCreated = false;
					exactTargetError = String.Format("CreateTriggeredSendDefinition Create: '{1}'. {0}\tStatus: '{2}'. {0}\tRequestID: '{3}'. {0}\tTrigSendID: '{4}'. {0}\tErrorCode: '{5}'. {0}\tStatusMessage: '{6}'. {0}\triggeredId: '{7}'", Environment.NewLine, triggeredSend.TriggredSendDefinitionInfo, scStatus, scRequestID, scResults[0].NewObjectID, scResults[0].ErrorCode, scResults[0].StatusMessage, triggeredSend.TriggredSendDefinitionName);
				}
			}
			return bCreated;
		}
		/// <summary>
		/// Creates the subscriber from user.
		/// </summary>
		/// <param name="jobID">The engagement ID.</param>
		/// <param name="user">The user.</param>
		/// <param name="adm">The adm.</param>
		/// <returns></returns>
		public static ExactTargetWebReference.Subscriber CreateSubscriberFromUser(string jobID, User user)
		{
			List<ExactTargetWebReference.Attribute> attributeList = new List<ExactTargetWebReference.Attribute>();

			//subscriber to whom email will be sent
			ExactTargetWebReference.Subscriber subscriber = new ExactTargetWebReference.Subscriber();

			string account = AppCoordinatorHelper.GetApplicationNamedValue(user.Customer.Name, user.Program.Name, user.Application.Name, Properties.Settings.Default.ExactTargetSubAccountNamedValueName, false);

			int subAccount;
			int.TryParse(account, out subAccount);

			if (default(int) != subAccount)
			{
				ExactTargetWebReference.ClientID clientId = new ExactTargetWebReference.ClientID();
				clientId.ID = subAccount;
				clientId.IDSpecified = true;
				subscriber.Client = clientId;
			}

			subscriber.SubscriberKey = jobID;

			ExactTargetWebReference.Attribute attributeEngagementID = new ExactTargetWebReference.Attribute();
			attributeEngagementID.Name = "EngagementID";
			attributeEngagementID.Value = jobID;
			attributeList.Add(attributeEngagementID);

			//Add Unsubscribe Key
			string UnsubKey = Convert.ToBase64String(System.Text.ASCIIEncoding.ASCII.GetBytes(string.Format("CustomerName|{0}|ProgramName|{1}|ApplicationName|{2}|EntityID|{3}|JobID|{4}",
				user.Customer.Name, user.Program.Name, user.Application.Name, user.GetExtensionAttribute("ProgramEntityId"), user.EUserId)));
			
			ExactTargetWebReference.Attribute UnsubbscribeEncryptedKey = new ExactTargetWebReference.Attribute();
			UnsubbscribeEncryptedKey.Name = Properties.Settings.Default.UserInfoEmailUnsubscribeEncryptedKeyApplicationExtensionAttributeName;
			UnsubbscribeEncryptedKey.Value = UnsubKey;
			attributeList.Add(UnsubbscribeEncryptedKey);
			subscriber.Owner = new ExactTargetWebReference.Owner();
			foreach (InfoBase info in user.InfoFields.InfoCollection)
			{
				if (info.FieldName == "StartDate" || info.FieldName == "EndDate" || info.FieldName == "EndDateInBound")
					continue;

				if (info.FieldName.ToUpper() == Properties.Settings.Default.UserEmailInfoFieldName.ToUpper())
					subscriber.EmailAddress = info.Value;
				if (info.FieldName.ToUpper() == "EmailOwner".ToUpper())
					subscriber.Owner.FromName = info.Value;
				if (info.FieldName.ToUpper() == "EmailFrom".ToUpper())
					subscriber.Owner.FromAddress = info.Value;

				ExactTargetAttribute(attributeList, info.FieldName, info.Value);
			}
			
			subscriber.Attributes = attributeList.ToArray();

			return subscriber;
		}
		private static void ExactTargetAttribute(List<ExactTargetWebReference.Attribute> attributeList, string name, string val)
		{
			ExactTargetWebReference.Attribute attribute = new ExactTargetWebReference.Attribute();

			attribute.Name = name;
			attribute.Value = val;

			attributeList.Add(attribute);
		}
		/// <summary>
		/// Queues the email.
		/// </summary>
		/// <param name="triggeredSendDefinitionName">Name of the triggered send definition.</param>
		/// <param name="subscriber">The subscriber.</param>
		private static bool QueueEmail(ExactTarget.TriggeredSendDefinition ActiveTriggeredSendDefinition, ExactTargetWebReference.Subscriber subscriber, int subAccount)
		{
			if (subscriber == null) throw new ArgumentNullException("subscriber");

			return QueueEmail(ActiveTriggeredSendDefinition, new List<ExactTargetWebReference.Subscriber>(new ExactTargetWebReference.Subscriber[] { subscriber }), subAccount);
		}
		/// <summary>
		/// Queues the emails.
		/// </summary>
		/// <param name="triggeredSendDefinitionName">Name of the triggered send definition.</param>
		/// <param name="subscribers">The subscribers.</param>
		private static bool QueueEmail(ExactTarget.TriggeredSendDefinition ActiveTriggeredSendDefinition, List<ExactTargetWebReference.Subscriber> subscribers, int subAccount)
		{
			if (string.IsNullOrWhiteSpace(ActiveTriggeredSendDefinition.TriggredSendDefinitionName)) throw new ArgumentNullException("triggeredSendDefinitionName");
			if (subscribers == null) throw new ArgumentNullException("subscribers");

			ExactTargetWebReference.TriggeredSendDefinition triggeredSendDefinition = new ExactTargetWebReference.TriggeredSendDefinition();
			triggeredSendDefinition.CustomerKey = ActiveTriggeredSendDefinition.TriggredSendDefinitionName;
			triggeredSendDefinition.Name = ActiveTriggeredSendDefinition.TriggredSendDefinitionName;
			triggeredSendDefinition.Description = ActiveTriggeredSendDefinition.TriggredSendDefinitionInfo;

			//Create Triggered Send
			ExactTargetWebReference.TriggeredSend triggeredSend = new ExactTargetWebReference.TriggeredSend();


			if (default(int) != subAccount)
			{
				ExactTargetWebReference.ClientID clientId = new ExactTargetWebReference.ClientID();
				clientId.ID = subAccount;
				clientId.IDSpecified = true;
				triggeredSend.Client = clientId;
			}

			triggeredSend.TriggeredSendDefinition = triggeredSendDefinition;
			triggeredSend.Subscribers = subscribers.ToArray(); //add subscribers to Triggered send  
			ExactTargetWebReference.APIObject[] triggeredSendArray = { triggeredSend };

			String requestId = null;
			String overAllStatus = null;

			//Create Options
			ExactTargetWebReference.CreateOptions createOptions = new ExactTargetWebReference.CreateOptions();
			createOptions.RequestType = ExactTargetWebReference.RequestType.Asynchronous; //If you want to send email Asynchronous, feature should be enabled.
			createOptions.RequestTypeSpecified = true;
            
			//createOptions.ConversationID = "MyConversationId1";

			using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
			{
				soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
				soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

				ExactTargetWebReference.CreateResult[] results = soapClient.Create(new ExactTargetWebReference.CreateOptions(), triggeredSendArray, out requestId, out overAllStatus);



				if (overAllStatus != "OK")
				{
					string error = String.Format("QueueEmail Create: '{1}'. {0}\tStatus: '{2}'. {0}\tRequestID: '{3}'. {0}\tTrigSendID: '{4}'. {0}\tErrorCode: '{5}'. {0}\tStatusMessage: '{6}'.", Environment.NewLine, ActiveTriggeredSendDefinition.TriggredSendDefinitionInfo, overAllStatus, requestId, results[0].NewObjectID, results[0].ErrorCode, results[0].StatusMessage);
					Logging.Log(error,1);
					//NocAlertHelper.CreateNocAlert(NocAlerts.NocAlertsClientLib.Severity.Error, -1, "Queue Email Error", error);
					return false;
				}

				return true;
			}
		}
		/// <summary>
		/// Queues the emails.
		/// </summary>
		/// <param name="triggeredSendDefinitionName">Name of the triggered send definition.</param>
		/// <param name="subscribers">The subscribers.</param>
		private static Dictionary<string, ExactTargetWebReference.CreateResult[]> QueueEmail_V2(TriggeredSendDefinition triggered, List<ExactTargetWebReference.Subscriber> subscribers, int subAccount)
		{
			if (string.IsNullOrWhiteSpace(triggered.TriggredSendDefinitionName)) throw new ArgumentNullException(" QueueEmailAsyn: triggeredSendDefinitionName");
			if (subscribers == null) throw new ArgumentNullException("QueueEmailAsyn: subscribers");

			// make an Exact Target TriggeredSendDefinition object
			// populate the customer, name, and description
			ExactTargetWebReference.TriggeredSendDefinition triggeredSendDefinition = new ExactTargetWebReference.TriggeredSendDefinition();
			triggeredSendDefinition.CustomerKey = triggered.TriggredSendDefinitionName;
			triggeredSendDefinition.Name = triggered.TriggredSendDefinitionName;
			triggeredSendDefinition.Description = triggered.TriggredSendDefinitionInfo;

			// Create Triggered Send
			ExactTargetWebReference.TriggeredSend triggeredSend = new ExactTargetWebReference.TriggeredSend();
			if (default(int) != subAccount)
			{
				ExactTargetWebReference.ClientID clientId = new ExactTargetWebReference.ClientID();
				clientId.ID = subAccount;
				clientId.IDSpecified = true;
				triggeredSend.Client = clientId;
			}

			// populate the triggered send
			triggeredSend.TriggeredSendDefinition = triggeredSendDefinition;
			triggeredSend.Subscribers = subscribers.ToArray(); //add subscribers to Triggered send  

			// wrap the triggered send in an Exact Target API Object array
			ExactTargetWebReference.APIObject[] triggeredSendArray = { triggeredSend };

			String requestId = null;
			String overAllStatus = null;

			// Create Options
			ExactTargetWebReference.CreateOptions createOptions = new ExactTargetWebReference.CreateOptions();
			createOptions.RequestType = ExactTargetWebReference.RequestType.Asynchronous; //If you want to send email Asynchronous, feature should be enabled.
			createOptions.RequestTypeSpecified = true;
			string errorMessage = string.Empty;
			Dictionary<string, ExactTargetWebReference.CreateResult[]> finalResult = new Dictionary<string, ExactTargetWebReference.CreateResult[]>();
			trace(string.Format("Start Using: {0}", DateTime.UtcNow));

			// send the triggered send via the Exact Target SOAP client
			using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
			{
				soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
				soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;
				DateTime startTime = DateTime.Now;

				ExactTargetWebReference.CreateResult[] results = soapClient.Create(new ExactTargetWebReference.CreateOptions(), triggeredSendArray, out requestId, out overAllStatus);

				if (triggeredSend.Subscribers.Count() > 0)
				{
					DateTime endTime = DateTime.Now;
					TimeSpan processTime = endTime - startTime;

					double d = (triggeredSend.Subscribers.Count() / (double)processTime.TotalSeconds);
					Logging.Log(
						string.Format("TIMINGS:{0}-{1}-{5}:rec:{2}:sec:{3}:r/s:{4}",
						"ExactTargetWebReference",
						triggered.TriggredSendDefinitionInfo,
						triggeredSend.Subscribers.Count().ToString(),
						processTime.TotalSeconds.ToString(),
						processTime.TotalSeconds > 0 ? d.ToString("#0.00") : triggeredSend.Subscribers.Count().ToString(),
						subAccount.ToString()),
						1);
				}

				string sMassage = results[0].StatusMessage;
				if (sMassage != "Created TriggeredSend")
				{
					errorMessage = String.Format("QueueEmail_V2 Create: '{1}'. {0}\tStatus: '{2}'. {0}\tRequestID: '{3}'. {0}\tTrigSendID: '{4}'. {0}\tErrorCode: '{5}'. {0}\tStatusMessage: '{6}'.", Environment.NewLine, triggered.TriggredSendDefinitionInfo, overAllStatus, requestId, results[0].NewObjectID, results[0].ErrorCode, results[0].StatusMessage);
					Logging.Log(errorMessage,1);

					finalResult.Add("error", results);
				}
				else
				{
					finalResult.Add("noerror", results);
				}
				trace(string.Format("End Using: {0}", DateTime.UtcNow));
				return finalResult;
			}

		}
		/// <summary>
		/// Gets the triggered send definition id.
		/// </summary>
		/// <param name="triggeredSendDefinitionName">Name of the triggered send definition.</param>
		/// <returns></returns>
		public static string GetTriggeredSendDefinitionId(string triggeredSendDefinitionName)
		{
			//Get Triggered SendID
			string triggerRequestID = null;
			ExactTargetWebReference.APIObject[] triggerResults = null;

			ExactTargetWebReference.SimpleFilterPart triggerIdFilter = new ExactTargetWebReference.SimpleFilterPart();
			triggerIdFilter.Property = "CustomerKey";
			triggerIdFilter.SimpleOperator = ExactTargetWebReference.SimpleOperators.equals;
			triggerIdFilter.Value = new string[] { triggeredSendDefinitionName };

			ExactTargetWebReference.RetrieveRequest triggerRr = new ExactTargetWebReference.RetrieveRequest();
			triggerRr.ObjectType = "TriggeredSendDefinition";
			triggerRr.Properties = new string[] { "ObjectId" };
			triggerRr.Filter = triggerIdFilter;
			triggerRr.QueryAllAccounts = true;
			triggerRr.QueryAllAccountsSpecified = true;

			using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
			{
				soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
				soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

				string triggerStatus = soapClient.Retrieve(triggerRr, out triggerRequestID, out triggerResults);


				if (triggerResults.Length != 1)
				{
					throw new Exception("GetTriggeredSendDefinitionId: Unexpected number of results returned. Count: " + triggerResults.Length + ". " + triggerResults.ToString());
				}

				return triggerResults[0].PartnerProperties[0].Value;
			}
		}
		/// <summary>
		/// Checks the results.
		/// </summary>
		/// <param name="triggeredSendDefinitionID">The triggered send definition ID.</param>
		private static List<EmailJobResult> CheckResults(string triggeredSendDefinitionID)
		{
			List<EmailJobResult> emailJobResults = new List<EmailJobResult>();

			emailJobResults.AddRange(GetOpenEvents(triggeredSendDefinitionID));
			emailJobResults.AddRange(GetBounceEvents(triggeredSendDefinitionID));
			emailJobResults.AddRange(GetClickedEvents(triggeredSendDefinitionID));
			emailJobResults.AddRange(GetForwardedEmailEvents(triggeredSendDefinitionID));
			emailJobResults.AddRange(GetNotSentEvents(triggeredSendDefinitionID));

			return emailJobResults;
		}
		/// <summary>
		/// Gets the subscriber attributes.
		/// </summary>
		/// <param name="jobID">The job ID.</param>
		/// <returns></returns>
		public List<string> GetSubscriberAttributes(string jobID)
		{

			ExactTargetWebReference.SimpleFilterPart idFilter = new ExactTargetWebReference.SimpleFilterPart();
			idFilter.Property = "SubscriberKey";
			idFilter.SimpleOperator = ExactTargetWebReference.SimpleOperators.equals;
			idFilter.Value = new string[] { jobID };


			//Example For ET
			ExactTargetWebReference.RetrieveRequest rr = new ExactTargetWebReference.RetrieveRequest();
			rr.ObjectType = "Subscriber";
			rr.Properties = new String[] { "ID", "SubscriberKey", "EmailAddress" };
			rr.Filter = idFilter;
			rr.QueryAllAccounts = true;
			rr.QueryAllAccountsSpecified = true;

			ExactTargetWebReference.APIObject[] results = null;
			string reqID;
			string status;

			List<string> attributes = new List<string>();

			using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
			{
				soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
				soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;


				status = soapClient.Retrieve(rr, out reqID, out results);
				foreach (ExactTargetWebReference.Subscriber s in results)
				{
					foreach (ExactTargetWebReference.Attribute att in s.Attributes)
					{
						attributes.Add("Name: " + att.Name + " Value: " + att.Value);
					}
				}
			}

			return attributes;
		}
        //New approach Mehran
        /// <summary>
        /// Checks the results.
        /// </summary>
        /// <param name="triggeredSendDefinitionID">The triggered send definition ID.</param>
        private static List<EmailJobResult> CheckResults(string triggeredSendDefinitionID, string accountName)
        {
            DateTime endDate = DateTime.UtcNow; //end date to current date time
            DateTime startTime = endDate.AddDays(-14); //start date starts from 14 days ago

            ExactTargetWebReference.SimpleFilterPart idFilter = new ExactTargetWebReference.SimpleFilterPart();
            idFilter.Property = "TriggeredSendDefinitionObjectID";
            idFilter.SimpleOperator = ExactTargetWebReference.SimpleOperators.equals;
            idFilter.Value = new string[] { triggeredSendDefinitionID };

            ExactTargetWebReference.SimpleFilterPart dateFilter = new ExactTargetWebReference.SimpleFilterPart();
            dateFilter.Property = "EventDate";
            dateFilter.SimpleOperator = ExactTargetWebReference.SimpleOperators.between;
            dateFilter.DateValue = new DateTime[2];
            dateFilter.DateValue[0] = startTime;
            dateFilter.DateValue[1] = endDate; //EndDate;

            ExactTargetWebReference.ComplexFilterPart cfilter = new ExactTargetWebReference.ComplexFilterPart();
            cfilter.LeftOperand = idFilter;
            cfilter.LogicalOperator = ExactTargetWebReference.LogicalOperators.AND;
            cfilter.RightOperand = dateFilter;

            List<EmailJobResult> emailJobResults = new List<EmailJobResult>();
            emailJobResults.AddRange(GetOpenEvents(triggeredSendDefinitionID, accountName, cfilter));
            emailJobResults.AddRange(GetBounceEvents(triggeredSendDefinitionID, accountName, cfilter));
            emailJobResults.AddRange(GetClickedEvents(triggeredSendDefinitionID, accountName, cfilter));
            emailJobResults.AddRange(GetForwardedEmailEvents(triggeredSendDefinitionID, accountName, cfilter));
            emailJobResults.AddRange(GetNotSentEvents(triggeredSendDefinitionID, accountName, cfilter));
            return emailJobResults;
        }
        static List<EmailJobResult> GetOpenEvents(string triggeredSendDefinitionID, string accountName, ExactTargetWebReference.ComplexFilterPart cfilter)
        {
            List<EmailJobResult> emailJobResults = new List<EmailJobResult>();

            int subAccount = default(int);
            int.TryParse(accountName, out subAccount);

            ExactTargetWebReference.ClientID clientId = new ExactTargetWebReference.ClientID();
            clientId.ID = subAccount;
            clientId.IDSpecified = true;

            ExactTargetWebReference.RetrieveRequest rr = new ExactTargetWebReference.RetrieveRequest();
            rr.ObjectType = "OpenEvent";
            rr.Properties = new string[] { "SubscriberKey", "ModifiedDate" };
            rr.Filter = cfilter;// idFilter;
            rr.ClientIDs = new ExactTargetWebReference.ClientID[] { clientId };

            string requestID = null;
            ExactTargetWebReference.APIObject[] results = null;

            string status;// = SoapClient.Retrieve(rr, out requestID, out results);
            using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
            {
                soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
                soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

                do
                {
                    status = soapClient.Retrieve(rr, out requestID, out results);
                    Parallel.ForEach(results, r =>
                    {
                        string subscriberKey = ((ExactTargetWebReference.OpenEvent)r).SubscriberKey;
                        try
                        {
                            Logging.Log(String.Format("OpenEvent for JobId: '{1}' in TriggeredSendDefinitionId: '{0}'", triggeredSendDefinitionID, subscriberKey), 2);

                            EmailJobResult emailJobResult = new EmailJobResult();
                            emailJobResult.JobId = long.Parse(((ExactTargetWebReference.OpenEvent)r).SubscriberKey);
                            DateTime ModifiedDate = ((ExactTargetWebReference.OpenEvent)r).ModifiedDate.Value.AddHours(timeOffset);
                            emailJobResult.ResultDate = new DateTime(ModifiedDate.Year, ModifiedDate.Month, ModifiedDate.Day, ModifiedDate.Hour, ModifiedDate.Minute, ModifiedDate.Second);
                            emailJobResult.EmailResult = EmailResult.OPENED.ToString();

                            lock (emailJobResults)
                            {
                                if (!emailJobResults.Where(e => e.ResultDate == emailJobResult.ResultDate && e.JobId == emailJobResult.JobId).Any())
                                    emailJobResults.Add(emailJobResult);
                            }
                        }
                        catch (Exception e)
                        {
                            Logging.Log(String.Format("EXCEPTION: GetOpenEvents {2} for JobId: '{1}' in TriggeredSendDefinitionId: '{0}'", triggeredSendDefinitionID, subscriberKey, e.Message), 1);
                        }
                    });

                    if (status.Equals("MoreDataAvailable"))
                    {
                        rr = new ExactTargetWebReference.RetrieveRequest();
                        rr.ContinueRequest = requestID;
                    }
                }
                while (status.Equals("MoreDataAvailable"));

                return emailJobResults;
            }
        }
        static List<EmailJobResult> GetClickedEvents(string triggeredSendDefinitionID, string accountName, ExactTargetWebReference.ComplexFilterPart cfilter)
        {
            List<EmailJobResult> emailJobResults = new List<EmailJobResult>();
            string requestID = null;
            ExactTargetWebReference.APIObject[] results = null;

            int subAccount = default(int);
            int.TryParse(accountName, out subAccount);

            ExactTargetWebReference.ClientID clientId = new ExactTargetWebReference.ClientID();
            clientId.ID = subAccount;
            clientId.IDSpecified = true;

            ExactTargetWebReference.RetrieveRequest rr = new ExactTargetWebReference.RetrieveRequest();
            rr.ObjectType = "ClickEvent";
            rr.Properties = new string[] { "SubscriberKey", "ModifiedDate" };
            rr.Filter = cfilter;// idFilter;
            rr.ClientIDs = new ExactTargetWebReference.ClientID[] { clientId };
           

            string status;// = SoapClient.Retrieve(rr, out requestID, out results);
            using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
            {
                soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
                soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

                do
                {
                    status = soapClient.Retrieve(rr, out requestID, out results);
                    Parallel.ForEach(results, r =>
                    {
                        string subscriberKey = ((ExactTargetWebReference.ClickEvent)r).SubscriberKey;
                        try
                        {
                            Logging.Log(String.Format("ClickEvent for JobId: '{1}' in TriggeredSendDefinitionId: '{0}'", triggeredSendDefinitionID, subscriberKey), 2);


                            EmailJobResult emailJobResult = new EmailJobResult();
                            emailJobResult.JobId = long.Parse(((ExactTargetWebReference.ClickEvent)r).SubscriberKey);
                            DateTime ModifiedDate = ((ExactTargetWebReference.ClickEvent)r).ModifiedDate.Value.AddHours(timeOffset);
                            emailJobResult.ResultDate = new DateTime(ModifiedDate.Year, ModifiedDate.Month, ModifiedDate.Day, ModifiedDate.Hour, ModifiedDate.Minute, ModifiedDate.Second);
                            emailJobResult.EmailResult = EmailResult.CLICKED.ToString();

                            lock (emailJobResults)
                            {
                                if (!emailJobResults.Where(e => e.ResultDate == emailJobResult.ResultDate && e.JobId == emailJobResult.JobId).Any())
                                    emailJobResults.Add(emailJobResult);
                            }
                        }
                        catch (Exception e)
                        {
                            Logging.Log(String.Format("EXCEPTION: GetClickedEvents {2} for JobId: '{1}' in TriggeredSendDefinitionId: '{0}'", triggeredSendDefinitionID, subscriberKey, e.Message), 1);
                        }
                    });

                    if (status.Equals("MoreDataAvailable"))
                    {
                        rr = new ExactTargetWebReference.RetrieveRequest();
                        rr.ContinueRequest = requestID;
                    }
                }
                while (status.Equals("MoreDataAvailable"));
                return emailJobResults;
            }
        }
        static List<EmailJobResult> GetNotSentEvents(string triggeredSendDefinitionID, string accountName, ExactTargetWebReference.ComplexFilterPart cfilter)
        {
            List<EmailJobResult> emailJobResults = new List<EmailJobResult>();

            string requestID = null;
            ExactTargetWebReference.APIObject[] results = null;

            int subAccount = default(int);
            int.TryParse(accountName, out subAccount);

            ExactTargetWebReference.ClientID clientId = new ExactTargetWebReference.ClientID();
            clientId.ID = subAccount;
            clientId.IDSpecified = true;

            ExactTargetWebReference.RetrieveRequest rr = new ExactTargetWebReference.RetrieveRequest();
            rr.ObjectType = "NotSentEvent";
            rr.Properties = new string[] { "SubscriberKey", "ModifiedDate" };
            rr.Filter = cfilter;// idFilter;
            rr.ClientIDs = new ExactTargetWebReference.ClientID[] { clientId };


            string status;// = SoapClient.Retrieve(rr, out requestID, out results);
            using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
            {
                soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
                soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

                int timeAdjuster = 0;
                do
                {
                    status = soapClient.Retrieve(rr, out requestID, out results);
                    Parallel.ForEach(results, r =>
                    {
                        string subscriberKey = ((ExactTargetWebReference.NotSentEvent)r).SubscriberKey;
                        try
                        {
                            Logging.Log(String.Format("NotSentEvent for JobId: '{1}' in TriggeredSendDefinitionId: '{0}'", triggeredSendDefinitionID, subscriberKey), 2);

                            EmailJobResult emailJobResult = new EmailJobResult();
                            emailJobResult.JobId = long.Parse(((ExactTargetWebReference.NotSentEvent)r).SubscriberKey);

                            DateTime ModifiedDate = ((ExactTargetWebReference.NotSentEvent)r).ModifiedDate.Value.AddHours(timeOffset);
                            //ModifiedDate = ModifiedDate.ToLocalTime();

                            emailJobResult.ResultDate = ModifiedDate.AddTicks(timeAdjuster);
                            timeAdjuster++;

                            emailJobResult.EmailResult = "NOTSENT";

                            lock (emailJobResults)
                            {
                                emailJobResults.Add(emailJobResult);
                            }
                        }
                        catch (Exception e)
                        {
                            //NocAlertHelper.CreateNocAlert(NocAlerts.NocAlertsClientLib.Severity.Error, -1, "Get Event Error", e);
                            Logging.Log(e.Message, 1);
                        }
                    });

                    if (status.Equals("MoreDataAvailable"))
                    {
                        rr = new ExactTargetWebReference.RetrieveRequest();
                        rr.ContinueRequest = requestID;
                    }
                }
                while (status.Equals("MoreDataAvailable"));

                return emailJobResults;
            }

        }
        static List<EmailJobResult> GetForwardedEmailEvents(string triggeredSendDefinitionID, string accountName, ExactTargetWebReference.ComplexFilterPart cfilter)
        {
            List<EmailJobResult> emailJobResults = new List<EmailJobResult>();

            string requestID = null;
            ExactTargetWebReference.APIObject[] results = null;

            int subAccount = default(int);
            int.TryParse(accountName, out subAccount);

            ExactTargetWebReference.ClientID clientId = new ExactTargetWebReference.ClientID();
            clientId.ID = subAccount;
            clientId.IDSpecified = true;


            ExactTargetWebReference.RetrieveRequest rr = new ExactTargetWebReference.RetrieveRequest();
            rr.ObjectType = "ForwardedEmailEvent";
            rr.Properties = new string[] { "SubscriberKey", "ModifiedDate" };
            rr.Filter = cfilter;// idFilter;
            rr.ClientIDs = new ExactTargetWebReference.ClientID[] { clientId };
          

            string status;// = SoapClient.Retrieve(rr, out requestID, out results);
            using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
            {
                soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
                soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

                int timeAdjuster = 0;
                do
                {
                    status = soapClient.Retrieve(rr, out requestID, out results);
                    Parallel.ForEach(results, r =>
                    {
                        string subscriberKey = ((ExactTargetWebReference.ForwardedEmailEvent)r).SubscriberKey;
                        try
                        {
                            Logging.Log(String.Format("ForwardedEmailEvent for JobId: '{1}' in TriggeredSendDefinitionId: '{0}'", triggeredSendDefinitionID, subscriberKey), 2);

                            EmailJobResult emailJobResult = new EmailJobResult();
                            emailJobResult.JobId = long.Parse(((ExactTargetWebReference.ForwardedEmailEvent)r).SubscriberKey);

                            DateTime ModifiedDate = ((ExactTargetWebReference.ForwardedEmailEvent)r).ModifiedDate.Value.AddHours(timeOffset);
                            //ModifiedDate = ModifiedDate.ToLocalTime();

                            emailJobResult.ResultDate = ModifiedDate.AddTicks(timeAdjuster);
                            timeAdjuster++;

                            emailJobResult.EmailResult = EmailResult.FORWARDED.ToString();

                            lock (emailJobResults)
                            {
                                emailJobResults.Add(emailJobResult);
                            }
                        }
                        catch (Exception e)
                        {
                            //NocAlertHelper.CreateNocAlert(NocAlerts.NocAlertsClientLib.Severity.Error, -1, "Get Event Error", e);
                            Logging.Log(e.Message, 1);
                        }
                    });

                    if (status.Equals("MoreDataAvailable"))
                    {
                        rr = new ExactTargetWebReference.RetrieveRequest();
                        rr.ContinueRequest = requestID;
                    }
                }
                while (status.Equals("MoreDataAvailable"));

                return emailJobResults;
            }

        }
        static List<EmailJobResult> GetBounceEvents(string triggeredSendDefinitionID, string accountName, ExactTargetWebReference.ComplexFilterPart cfilter)
        {
            List<EmailJobResult> emailJobResults = new List<EmailJobResult>();

            string requestID = null;
            ExactTargetWebReference.APIObject[] results = null;

            int subAccount = default(int);
            int.TryParse(accountName, out subAccount);

            ExactTargetWebReference.ClientID clientId = new ExactTargetWebReference.ClientID();
            clientId.ID = subAccount;
            clientId.IDSpecified = true;

            ExactTargetWebReference.RetrieveRequest rr = new ExactTargetWebReference.RetrieveRequest();
            rr.ObjectType = "BounceEvent";
            rr.Properties = new string[] { "SubscriberKey", "ModifiedDate", "BounceCategory", "SMTPCode" };
            rr.Filter = cfilter;// idFilter;
            rr.ClientIDs = new ExactTargetWebReference.ClientID[] { clientId };
            

            string status;// = SoapClient.Retrieve(rr, out requestID, out results);
            using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
            {
                soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
                soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

                int timeAdjuster = 0;
                do
                {
                    status = soapClient.Retrieve(rr, out requestID, out results);
                    Parallel.ForEach(results, r =>
                    {
                        string subscriberKey = ((ExactTargetWebReference.BounceEvent)r).SubscriberKey;
                        try
                        {
                            Logging.Log(String.Format("BounceEvent for JobId: '{1}' in TriggeredSendDefinitionId: '{0}'", triggeredSendDefinitionID, subscriberKey) +
                                " \n\tBounceCategory: " + ((ExactTargetWebReference.BounceEvent)r).BounceCategory +
                                " \n\tBounceType: " + ((ExactTargetWebReference.BounceEvent)r).BounceType +
                                " \n\tSMTPCode: " + ((ExactTargetWebReference.BounceEvent)r).SMTPCode +
                                " \n\tSMTPReason: " + ((ExactTargetWebReference.BounceEvent)r).SMTPReason, 2);

                            EmailJobResult emailJobResult = new EmailJobResult();
                            emailJobResult.JobId = long.Parse(((ExactTargetWebReference.BounceEvent)r).SubscriberKey);

                            DateTime ModifiedDate = ((ExactTargetWebReference.BounceEvent)r).ModifiedDate.Value.AddHours(timeOffset);

                            emailJobResult.ResultDate = ModifiedDate.AddTicks(timeAdjuster);
                            timeAdjuster++;

                            string result = ((ExactTargetWebReference.BounceEvent)r).BounceCategory;
                            string[] bounceArr = result.Split('-');

                            string bounceResult = bounceArr[0].Trim().ToUpper().Replace(" ", "").Replace("/OTHER", "");
                            string bounceReason = bounceArr[1].Trim().ToUpper().Replace(" ", "_");

                            EmailResult res;
                            if (Enum.TryParse<EmailResult>(bounceResult, out res))
                            {
                                emailJobResult.EmailResult = bounceResult;
                            }
                            else
                            {
                                emailJobResult.EmailResult = EmailResult.UNKNOWNBOUNCE.ToString();
                            }

                            EmailBounceReason bounceres;
                            if (Enum.TryParse<EmailBounceReason>(bounceReason, out bounceres))
                            {
                                emailJobResult.BounceReason = bounceReason;
                            }
                            else
                            {
                                emailJobResult.BounceReason = EmailBounceReason.UNKNOWN.ToString();
                            }


                            lock (emailJobResults)
                            {
                                emailJobResults.Add(emailJobResult);
                            }
                        }
                        catch (Exception e)
                        {
                            //NocAlertHelper.CreateNocAlert(NocAlerts.NocAlertsClientLib.Severity.Error, -1, "Get Event Error", e);
                            Logging.Log(e.Message, 1);
                        }
                    });
                    if (status.Equals("MoreDataAvailable"))
                    {
                        rr = new ExactTargetWebReference.RetrieveRequest();
                        rr.ContinueRequest = requestID;
                    }
                }
                while (status.Equals("MoreDataAvailable"));

                return emailJobResults;
            }
        }
        public static List<EmailJobResult> CheckResultsForTriggeredSendDefinitionS3(ExactTarget.TriggeredSendDefinition def)
        {
            List<EmailJobResult> results = new List<EmailJobResult>();

            if (def == null) return results;
            if (def.TriggeredSendDefinitionId == null || def.TriggeredSendDefinitionId == default(long))
            {
                Logging.Log("NO TriggeredSendDefinitionId in TriggeredSendDefinition", 1);
                //NocAlertHelper.CreateNocAlert(NocAlerts.NocAlertsClientLib.Severity.Warning, def.ApplicationId, "NO TriggeredSendDefinitionId in TriggeredSendDefinition", "TriggredSendDefinitionName: " + def.TriggredSendDefinitionName);
            }

            if (!string.IsNullOrWhiteSpace(def.ExactTargetTriggeredSendDefinitionId))
            {
                if (string.IsNullOrEmpty(def.SubAccountName))
                {
                    def.SubAccountName = "83832";
                }
                results = CheckResults(def.ExactTargetTriggeredSendDefinitionId, def.SubAccountName);
                results.ForEach(r => r.CustomerName = def.CustomerName);
                results.ForEach(r => r.ProgramName = def.ProgramName);
                results.ForEach(r => r.ApplicationName = def.ApplicationName);
            }

            return results;
        }
        public static ExactTarget.TriggeredSendDefinition TryActiveTriggeredSendDefinition(User user, string templateName)
        {

            if (user == null) throw new ArgumentNullException("TryActiveTriggeredSendDefinition: User");
            if (string.IsNullOrWhiteSpace(user.Customer.Name)) throw new ArgumentNullException("TryActiveTriggeredSendDefinition: User.Customer.Name");
            if (string.IsNullOrWhiteSpace(user.Program.Name)) throw new ArgumentNullException("TryActiveTriggeredSendDefinition: User.Program.Name");
            if (string.IsNullOrWhiteSpace(user.Application.Name)) throw new ArgumentNullException("TryActiveTriggeredSendDefinition: User.Application.Name");

            string ExactEnvironment = AppCoordinatorHelper.EnvironmentAndProcess["Environment"];
            StringBuilder keybuilder = new StringBuilder();
            keybuilder.Append(string.Format("{0}/{1}_{2}_{3}_{4}/*", EXACT_DIRECTORY, user.Customer.Name, user.Program.Name, user.Application.Name, templateName));

            try
            {

                string triggeredSendDefinitionXml = "";
                IDictionary<string, string> messages = S3.S3Cache(ExactEnvironment).DownLoadByPartialKey
                                                       (ExactEnvironment + EXACT_BUCKET,
                                                       keybuilder.ToString(), false);


                foreach (KeyValuePair<string, string> msg in messages)
                {
                    if (!string.IsNullOrEmpty(msg.Value))
                    {
                        triggeredSendDefinitionXml = msg.Value;
                        break;
                    }
                }

                if (string.IsNullOrWhiteSpace(triggeredSendDefinitionXml))
                    return null;

                return ExactTarget.TriggeredSendDefinition.FromXml(triggeredSendDefinitionXml);
            }
            catch (Exception e)
            {
                string errorMessage = "TryActiveTriggeredSendDefinition: " + e.Message;
                throw new Exception(errorMessage);
            }
        }
        public static void CreateAndLockTriggeredSendDefinitionS3(ExactTarget.TriggeredSendDefinition triggeredSendDefinition)
        {
            if (triggeredSendDefinition == null) throw new ArgumentNullException("triggeredSendDefinition");
            //if (triggeredSendDefinition.ApplicationId == default(int)) throw new ArgumentNullException("triggeredSendDefinition.ApplicationId");
            if (triggeredSendDefinition.TriggeredSendExpirationUtc == null || triggeredSendDefinition.TriggeredSendExpirationUtc == default(DateTime)) throw new ArgumentNullException("triggeredSendDefinition.TriggeredSendExpirationUtc");
            if (string.IsNullOrWhiteSpace(triggeredSendDefinition.TemplateName)) throw new ArgumentNullException("triggeredSendDefinition.TemplateName");
            if (string.IsNullOrWhiteSpace(triggeredSendDefinition.TriggredSendDefinitionName)) throw new ArgumentNullException("triggeredSendDefinition.TriggredSendDefinitionName");
            if (triggeredSendDefinition.LockExpirationUtc == null || triggeredSendDefinition.LockExpirationUtc == default(DateTime)) throw new ArgumentNullException("triggeredSendDefinition.LockExpirationUtc");
            if (triggeredSendDefinition.StatusExpirationUtc == null || triggeredSendDefinition.StatusExpirationUtc == default(DateTime)) throw new ArgumentNullException("triggeredSendDefinition.StatusExpirationUtc");
            if (triggeredSendDefinition.StatusCheckIntervalMinutes == default(int)) throw new ArgumentNullException("triggeredSendDefinition.StatusCheckIntercalMinutes");
            if (string.IsNullOrWhiteSpace(triggeredSendDefinition.CustomerName)) throw new ArgumentNullException("triggeredSendDefinition.CustomerName");
            if (string.IsNullOrWhiteSpace(triggeredSendDefinition.ProgramName)) throw new ArgumentNullException("triggeredSendDefinition.ProgramName");
            if (string.IsNullOrWhiteSpace(triggeredSendDefinition.ApplicationName)) throw new ArgumentNullException("triggeredSendDefinition.ApplicationName");

            string ExactEnvironment = AppCoordinatorHelper.EnvironmentAndProcess["Environment"];
            string triggeredSendDefinitionXml = triggeredSendDefinition.ToXml();
            string progNameDir = string.Format("{0}_{1}_{2}_{3}", triggeredSendDefinition.CustomerName, triggeredSendDefinition.ProgramName, triggeredSendDefinition.ApplicationName, triggeredSendDefinition.TemplateName);
            string triggeredFileName = string.Format("{0}_{1}_{2}_{3}_{4}", EXACT_PREFIX, triggeredSendDefinition.ProgramName, triggeredSendDefinition.ApplicationName, triggeredSendDefinition.TemplateName, triggeredSendDefinition.TriggredSendDefinitionName);
            StringBuilder triggeredSendskeybuilder = new StringBuilder();
            triggeredSendskeybuilder.Append(string.Format("{0}/{1}/{2}", EXACT_DIRECTORY, progNameDir, triggeredFileName));

            StringBuilder activeTriggeredSendskeybuilder = new StringBuilder();
            activeTriggeredSendskeybuilder.Append(string.Format("{0}/{1}", EXACT_ACTIVE_DIRECTORY, triggeredFileName));
            try
            {

                S3.S3Cache(ExactEnvironment).UploadXml(ExactEnvironment + EXACT_BUCKET, triggeredSendDefinitionXml, triggeredSendskeybuilder.ToString());

                S3.S3Cache(ExactEnvironment).UploadXml(ExactEnvironment + EXACT_BUCKET, triggeredSendDefinitionXml, activeTriggeredSendskeybuilder.ToString());

            }
            catch (Exception ex)
            {

                string errorMsg = string.Format("EXCEPTION: CreateAndLockTriggeredSendDefinition: {0}", ex.Message);
                throw new Exception(errorMsg);
            }
        }
        // End new approach
		static List<EmailJobResult> GetOpenEvents(string triggeredSendDefinitionID)
		{
			List<EmailJobResult> emailJobResults = new List<EmailJobResult>();

			string requestID = null;
			ExactTargetWebReference.APIObject[] results = null;

			ExactTargetWebReference.SimpleFilterPart idFilter = new ExactTargetWebReference.SimpleFilterPart();
			idFilter.Property = "TriggeredSendDefinitionObjectID";
			idFilter.SimpleOperator = ExactTargetWebReference.SimpleOperators.equals;
			idFilter.Value = new string[] { triggeredSendDefinitionID };


			ExactTargetWebReference.RetrieveRequest rr = new ExactTargetWebReference.RetrieveRequest();
			rr.ObjectType = "OpenEvent";
			rr.Properties = new string[] { "SubscriberKey", "ModifiedDate" };
			rr.Filter = idFilter;
			rr.QueryAllAccounts = true;
			rr.QueryAllAccountsSpecified = true;

			string status;// = SoapClient.Retrieve(rr, out requestID, out results);
			using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
			{
				soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
				soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

				do
				{
					status = soapClient.Retrieve(rr, out requestID, out results);
					Parallel.ForEach(results, r =>
					{
						string subscriberKey = ((ExactTargetWebReference.OpenEvent)r).SubscriberKey;
						try
						{
							Logging.Log(String.Format("OpenEvent for JobId: '{1}' in TriggeredSendDefinitionId: '{0}'", triggeredSendDefinitionID, subscriberKey),2);

							EmailJobResult emailJobResult = new EmailJobResult();
							emailJobResult.JobId = long.Parse(((ExactTargetWebReference.OpenEvent)r).SubscriberKey);
							DateTime ModifiedDate = ((ExactTargetWebReference.OpenEvent)r).ModifiedDate.Value.AddHours(timeOffset);
							emailJobResult.ResultDate = new DateTime(ModifiedDate.Year, ModifiedDate.Month, ModifiedDate.Day, ModifiedDate.Hour, ModifiedDate.Minute, 0);
							emailJobResult.EmailResult = EmailResult.OPENED.ToString();

							lock (emailJobResults)
							{
								if (!emailJobResults.Where(e => e.ResultDate == emailJobResult.ResultDate && e.JobId == emailJobResult.JobId).Any())
									emailJobResults.Add(emailJobResult);
							}
						}
						catch (Exception e)
						{
							Logging.Log(String.Format("EXCEPTION: GetOpenEvents {2} for JobId: '{1}' in TriggeredSendDefinitionId: '{0}'", triggeredSendDefinitionID, subscriberKey, e.Message), 1);
						}
					});

					if (status.Equals("MoreDataAvailable"))
					{
						rr = new ExactTargetWebReference.RetrieveRequest();
						rr.ContinueRequest = requestID;
					}
				}
				while (status.Equals("MoreDataAvailable"));

				return emailJobResults;
			}
		}
		static List<EmailJobResult> GetClickedEvents(string triggeredSendDefinitionID)
		{
			List<EmailJobResult> emailJobResults = new List<EmailJobResult>();

			string requestID = null;
			ExactTargetWebReference.APIObject[] results = null;

			ExactTargetWebReference.SimpleFilterPart idFilter = new ExactTargetWebReference.SimpleFilterPart();
			idFilter.Property = "TriggeredSendDefinitionObjectID";
			idFilter.SimpleOperator = ExactTargetWebReference.SimpleOperators.equals;
			idFilter.Value = new string[] { triggeredSendDefinitionID };


			ExactTargetWebReference.RetrieveRequest rr = new ExactTargetWebReference.RetrieveRequest();
			rr.ObjectType = "ClickEvent";
			rr.Properties = new string[] { "SubscriberKey", "ModifiedDate" };
			rr.Filter = idFilter;
			rr.QueryAllAccounts = true;
			rr.QueryAllAccountsSpecified = true;

			string status;// = SoapClient.Retrieve(rr, out requestID, out results);
			using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
			{
				soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
				soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

				do
				{
					status = soapClient.Retrieve(rr, out requestID, out results);
					Parallel.ForEach(results, r =>
					{
						string subscriberKey = ((ExactTargetWebReference.ClickEvent)r).SubscriberKey;
						try
						{
							Logging.Log(String.Format("ClickEvent for JobId: '{1}' in TriggeredSendDefinitionId: '{0}'", triggeredSendDefinitionID, subscriberKey),2);


							EmailJobResult emailJobResult = new EmailJobResult();
							emailJobResult.JobId = long.Parse(((ExactTargetWebReference.ClickEvent)r).SubscriberKey);
							DateTime ModifiedDate = ((ExactTargetWebReference.ClickEvent)r).ModifiedDate.Value.AddHours(timeOffset);
							emailJobResult.ResultDate = new DateTime(ModifiedDate.Year, ModifiedDate.Month, ModifiedDate.Day, ModifiedDate.Hour, ModifiedDate.Minute, 0);
							emailJobResult.EmailResult = EmailResult.CLICKED.ToString();

							lock (emailJobResults)
							{
								if (!emailJobResults.Where(e => e.ResultDate == emailJobResult.ResultDate && e.JobId == emailJobResult.JobId).Any())
									emailJobResults.Add(emailJobResult);
							}
						}
						catch (Exception e)
						{
							Logging.Log(String.Format("EXCEPTION: GetClickedEvents {2} for JobId: '{1}' in TriggeredSendDefinitionId: '{0}'", triggeredSendDefinitionID, subscriberKey, e.Message), 1);
						}
					});

					if (status.Equals("MoreDataAvailable"))
					{
						rr = new ExactTargetWebReference.RetrieveRequest();
						rr.ContinueRequest = requestID;
					}
				}
				while (status.Equals("MoreDataAvailable"));
				return emailJobResults;
			}
		}
		static List<EmailJobResult> GetNotSentEvents(string triggeredSendDefinitionID)
		{
			List<EmailJobResult> emailJobResults = new List<EmailJobResult>();

			string requestID = null;
			ExactTargetWebReference.APIObject[] results = null;

			ExactTargetWebReference.SimpleFilterPart idFilter = new ExactTargetWebReference.SimpleFilterPart();
			idFilter.Property = "TriggeredSendDefinitionObjectID";
			idFilter.SimpleOperator = ExactTargetWebReference.SimpleOperators.equals;
			idFilter.Value = new string[] { triggeredSendDefinitionID };


			ExactTargetWebReference.RetrieveRequest rr = new ExactTargetWebReference.RetrieveRequest();
			rr.ObjectType = "NotSentEvent";
			rr.Properties = new string[] { "SubscriberKey", "ModifiedDate" };
			rr.Filter = idFilter;
			rr.QueryAllAccounts = true;
			rr.QueryAllAccountsSpecified = true;

			string status;// = SoapClient.Retrieve(rr, out requestID, out results);
			using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
			{
				soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
				soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

				int timeAdjuster = 0;
				do
				{
					status = soapClient.Retrieve(rr, out requestID, out results);
					Parallel.ForEach(results, r =>
					{
						string subscriberKey = ((ExactTargetWebReference.NotSentEvent)r).SubscriberKey;
						try
						{
							Logging.Log(String.Format("NotSentEvent for JobId: '{1}' in TriggeredSendDefinitionId: '{0}'", triggeredSendDefinitionID, subscriberKey),2);

							EmailJobResult emailJobResult = new EmailJobResult();
							emailJobResult.JobId = long.Parse(((ExactTargetWebReference.NotSentEvent)r).SubscriberKey);

							DateTime ModifiedDate = ((ExactTargetWebReference.NotSentEvent)r).ModifiedDate.Value.AddHours(timeOffset);
							//ModifiedDate = ModifiedDate.ToLocalTime();

							emailJobResult.ResultDate = ModifiedDate.AddTicks(timeAdjuster);
							timeAdjuster++;

							emailJobResult.EmailResult = "NOTSENT";

							lock (emailJobResults)
							{
								emailJobResults.Add(emailJobResult);
							}
						}
						catch (Exception e)
						{
							//NocAlertHelper.CreateNocAlert(NocAlerts.NocAlertsClientLib.Severity.Error, -1, "Get Event Error", e);
							Logging.Log(e.Message,1);
						}
					});

					if (status.Equals("MoreDataAvailable"))
					{
						rr = new ExactTargetWebReference.RetrieveRequest();
						rr.ContinueRequest = requestID;
					}
				}
				while (status.Equals("MoreDataAvailable"));

				return emailJobResults;
			}

		}
		static List<EmailJobResult> GetForwardedEmailEvents(string triggeredSendDefinitionID)
		{
			List<EmailJobResult> emailJobResults = new List<EmailJobResult>();

			string requestID = null;
			ExactTargetWebReference.APIObject[] results = null;

			ExactTargetWebReference.SimpleFilterPart idFilter = new ExactTargetWebReference.SimpleFilterPart();
			idFilter.Property = "TriggeredSendDefinitionObjectID";
			idFilter.SimpleOperator = ExactTargetWebReference.SimpleOperators.equals;
			idFilter.Value = new string[] { triggeredSendDefinitionID };


			ExactTargetWebReference.RetrieveRequest rr = new ExactTargetWebReference.RetrieveRequest();
			rr.ObjectType = "ForwardedEmailEvent";
			rr.Properties = new string[] { "SubscriberKey", "ModifiedDate" };
			rr.Filter = idFilter;
			rr.QueryAllAccounts = true;
			rr.QueryAllAccountsSpecified = true;

			string status;// = SoapClient.Retrieve(rr, out requestID, out results);
			using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
			{
				soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
				soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

				int timeAdjuster = 0;
				do
				{
					status = soapClient.Retrieve(rr, out requestID, out results);
					Parallel.ForEach(results, r =>
					{
						string subscriberKey = ((ExactTargetWebReference.ForwardedEmailEvent)r).SubscriberKey;
						try
						{
							Logging.Log(String.Format("ForwardedEmailEvent for JobId: '{1}' in TriggeredSendDefinitionId: '{0}'", triggeredSendDefinitionID, subscriberKey),2);

							EmailJobResult emailJobResult = new EmailJobResult();
							emailJobResult.JobId = long.Parse(((ExactTargetWebReference.ForwardedEmailEvent)r).SubscriberKey);

							DateTime ModifiedDate = ((ExactTargetWebReference.ForwardedEmailEvent)r).ModifiedDate.Value.AddHours(timeOffset);
							//ModifiedDate = ModifiedDate.ToLocalTime();

							emailJobResult.ResultDate = ModifiedDate.AddTicks(timeAdjuster);
							timeAdjuster++;

							emailJobResult.EmailResult = EmailResult.FORWARDED.ToString();

							lock (emailJobResults)
							{
								emailJobResults.Add(emailJobResult);
							}
						}
						catch (Exception e)
						{
							//NocAlertHelper.CreateNocAlert(NocAlerts.NocAlertsClientLib.Severity.Error, -1, "Get Event Error", e);
							Logging.Log(e.Message,1);
						}
					});

					if (status.Equals("MoreDataAvailable"))
					{
						rr = new ExactTargetWebReference.RetrieveRequest();
						rr.ContinueRequest = requestID;
					}
				}
				while (status.Equals("MoreDataAvailable"));

				return emailJobResults;
			}

		}
		static List<EmailJobResult> GetUnsubEvents(string triggeredSendDefinitionID)
		{
			List<EmailJobResult> emailJobResults = new List<EmailJobResult>();

			string requestID = null;
			ExactTargetWebReference.APIObject[] results = null;

			ExactTargetWebReference.SimpleFilterPart idFilter = new ExactTargetWebReference.SimpleFilterPart();
			idFilter.Property = "TriggeredSendDefinitionObjectID";
			idFilter.SimpleOperator = ExactTargetWebReference.SimpleOperators.equals;
			idFilter.Value = new string[] { triggeredSendDefinitionID };


			ExactTargetWebReference.RetrieveRequest rr = new ExactTargetWebReference.RetrieveRequest();
			rr.ObjectType = "UnsubEvent";
			rr.Properties = new string[] { "SubscriberKey", "ModifiedDate" };
			rr.Filter = idFilter;
			rr.QueryAllAccounts = true;
			rr.QueryAllAccountsSpecified = true;

			string status;// = SoapClient.Retrieve(rr, out requestID, out results);
			using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
			{
				soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
				soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

				int timeAdjuster = 0;
				do
				{
					status = soapClient.Retrieve(rr, out requestID, out results);
					Parallel.ForEach(results, r =>
					{
						string subscriberKey = ((ExactTargetWebReference.UnsubEvent)r).SubscriberKey;
						try
						{
							Logging.Log(String.Format("UnsubEvent for JobId: '{1}' in TriggeredSendDefinitionId: '{0}'", triggeredSendDefinitionID, subscriberKey),2);

							EmailJobResult emailJobResult = new EmailJobResult();
							emailJobResult.JobId = long.Parse(((ExactTargetWebReference.UnsubEvent)r).SubscriberKey);

							DateTime ModifiedDate = ((ExactTargetWebReference.UnsubEvent)r).ModifiedDate.Value.AddHours(timeOffset);
							//ModifiedDate = ModifiedDate.ToLocalTime();

							emailJobResult.ResultDate = ModifiedDate.AddTicks(timeAdjuster);
							timeAdjuster++;

							emailJobResult.EmailResult = EmailResult.UNSUBSCRIBED.ToString();

							lock (emailJobResults)
							{
								emailJobResults.Add(emailJobResult);
							}
						}
						catch (Exception e)
						{
							//NocAlertHelper.CreateNocAlert(NocAlerts.NocAlertsClientLib.Severity.Error, -1, "Get Event Error", e);
							Logging.Log(e.Message,1);
						}
					});

					if (status.Equals("MoreDataAvailable"))
					{
						rr = new ExactTargetWebReference.RetrieveRequest();
						rr.ContinueRequest = requestID;
					}
				}
				while (status.Equals("MoreDataAvailable"));

				return emailJobResults;
			}
		}
		static List<EmailJobResult> GetBounceEvents(string triggeredSendDefinitionID)
		{
			List<EmailJobResult> emailJobResults = new List<EmailJobResult>();

			string requestID = null;
			ExactTargetWebReference.APIObject[] results = null;

			ExactTargetWebReference.SimpleFilterPart idFilter = new ExactTargetWebReference.SimpleFilterPart();
			idFilter.Property = "TriggeredSendDefinitionObjectID";
			idFilter.SimpleOperator = ExactTargetWebReference.SimpleOperators.equals;
			idFilter.Value = new string[] { triggeredSendDefinitionID };


			ExactTargetWebReference.RetrieveRequest rr = new ExactTargetWebReference.RetrieveRequest();
			rr.ObjectType = "BounceEvent";
			rr.Properties = new string[] { "SubscriberKey", "ModifiedDate", "BounceCategory", "SMTPCode" };
			rr.Filter = idFilter;
			rr.QueryAllAccounts = true;
			rr.QueryAllAccountsSpecified = true;

			string status;// = SoapClient.Retrieve(rr, out requestID, out results);
			using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
			{
				soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
				soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

				int timeAdjuster = 0;
				do
				{
					status = soapClient.Retrieve(rr, out requestID, out results);
					Parallel.ForEach(results, r =>
					{
						string subscriberKey = ((ExactTargetWebReference.BounceEvent)r).SubscriberKey;
						try
						{
							Logging.Log(String.Format("BounceEvent for JobId: '{1}' in TriggeredSendDefinitionId: '{0}'", triggeredSendDefinitionID, subscriberKey) +
								" \n\tBounceCategory: " + ((ExactTargetWebReference.BounceEvent)r).BounceCategory +
								" \n\tBounceType: " + ((ExactTargetWebReference.BounceEvent)r).BounceType +
								" \n\tSMTPCode: " + ((ExactTargetWebReference.BounceEvent)r).SMTPCode +
								" \n\tSMTPReason: " + ((ExactTargetWebReference.BounceEvent)r).SMTPReason,2);

							EmailJobResult emailJobResult = new EmailJobResult();
							emailJobResult.JobId = long.Parse(((ExactTargetWebReference.BounceEvent)r).SubscriberKey);

							DateTime ModifiedDate = ((ExactTargetWebReference.BounceEvent)r).ModifiedDate.Value.AddHours(timeOffset);

							emailJobResult.ResultDate = ModifiedDate.AddTicks(timeAdjuster);
							timeAdjuster++;

							string result = ((ExactTargetWebReference.BounceEvent)r).BounceCategory;
							string[] bounceArr = result.Split('-');

							string bounceResult = bounceArr[0].Trim().ToUpper().Replace(" ", "").Replace("/OTHER", "");
							string bounceReason = bounceArr[1].Trim().ToUpper().Replace(" ", "_");

							EmailResult res;
							if (Enum.TryParse<EmailResult>(bounceResult, out res))
							{
								emailJobResult.EmailResult = bounceResult;
							}
							else
							{
								emailJobResult.EmailResult = EmailResult.UNKNOWNBOUNCE.ToString();
							}

							EmailBounceReason bounceres;
							if (Enum.TryParse<EmailBounceReason>(bounceReason, out bounceres))
							{
								emailJobResult.BounceReason = bounceReason;
							}
							else
							{
								emailJobResult.BounceReason = EmailBounceReason.UNKNOWN.ToString();
							}


							lock (emailJobResults)
							{
								emailJobResults.Add(emailJobResult);
							}
						}
						catch (Exception e)
						{
							//NocAlertHelper.CreateNocAlert(NocAlerts.NocAlertsClientLib.Severity.Error, -1, "Get Event Error", e);
							Logging.Log(e.Message,1);
						}
					});
					if (status.Equals("MoreDataAvailable"))
					{
						rr = new ExactTargetWebReference.RetrieveRequest();
						rr.ContinueRequest = requestID;
					}
				}
				while (status.Equals("MoreDataAvailable"));

				return emailJobResults;
			}
		}
		/// <summary>
		/// Gets the list ID.
		/// </summary>
		/// <param name="listName">Name of the list.</param>
		/// <returns></returns>
		public static int GetListID(string listName)
		{
			DataSet ds = new DataSet();
			DataTable dt = new DataTable("Lists");
			dt.Columns.Add("ID");
			ds.Tables.Add(dt);

			ExactTargetWebReference.SimpleFilterPart sfp = new ExactTargetWebReference.SimpleFilterPart();
			sfp.Property = "ListName";
			sfp.SimpleOperator = ExactTargetWebReference.SimpleOperators.equals;
			sfp.Value = new string[] { listName }; //EP List

			// Action: Retrieve a list of all lists in an account
			// 1. Create the Retrieve Request and specify object and properties
			string requestID = null;
			ExactTargetWebReference.APIObject[] results = null;
			ExactTargetWebReference.RetrieveRequest rr = new ExactTargetWebReference.RetrieveRequest();
			rr.ObjectType = "List";
			rr.Properties = new string[] { "ID" };
			rr.Filter = sfp;
			rr.QueryAllAccounts = true;
			rr.QueryAllAccountsSpecified = true;

			// 2. Send the Retrieve request using the Retrieve
			using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
			{
				soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
				soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

				string status = soapClient.Retrieve(rr, out requestID, out results);

			}

			if (results.Length != 1)
			{
				throw new Exception("Unexpected number of results returned. Count: " + results.Length + ". " + results.ToString());
			}

			ExactTargetWebReference.List list = (ExactTargetWebReference.List)results[0];

			return list.ID;
		}
		/// <summary>
		/// Gets the email ID.
		/// </summary>
		/// <param name="emailName">Name of the email.</param>
		/// <returns></returns>
		public static int GetEmailID(string emailName)
		{
			ExactTargetWebReference.SimpleFilterPart sfp = new ExactTargetWebReference.SimpleFilterPart();
			sfp.Property = "Name";
			sfp.SimpleOperator = ExactTargetWebReference.SimpleOperators.equals;
			sfp.Value = new string[] { emailName };

			// Action: Retrieve a list of all lists in an account
			// 1. Create the Retrieve Request and specify object and properties
			string requestID = null;
			ExactTargetWebReference.APIObject[] results = null;
			ExactTargetWebReference.RetrieveRequest rr = new ExactTargetWebReference.RetrieveRequest();

			//Specify Sub account to be used
			//if (default(int) != subAccount)
			//{
			//    ExactTargetWebReference.ClientID clientId = new ExactTargetWebReference.ClientID();

			//    //clientId.PartnerClientKey = subAccountName;
			//    clientId.ID = subAccount;
			//    clientId.IDSpecified = true;

			//    //rr.ClientIDs = new ExactTargetWebReference.ClientID[1];
			//    rr.Options = new ExactTargetWebReference.RetrieveOptions();
			//    rr.Options.Client = clientId;

			//}

			rr.QueryAllAccounts = true;
			rr.QueryAllAccountsSpecified = true;

			rr.ObjectType = "Email";
			rr.Properties = new string[] { "ID", "Name" };
			rr.Filter = sfp;


			// 2. Send the Retrieve request using the Retrieve
			string status = string.Empty;

			using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
			{
				soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
				soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

				status = soapClient.Retrieve(rr, out requestID, out results);
			}

			if (results.Length != 1)
			{
				throw new Exception("soapClient.Retrieve: '" + status + "' EmailName " + emailName + "... Unexpected number of results returned. Count: " + results.Length + ". " + results.ToString());
			}

			ExactTargetWebReference.Email email = (ExactTargetWebReference.Email)results[0];

			return email.ID;
		}
		public static string GetHashNum(User user, string sendClassificationName, string templateName, out string nameInfo)
		{
			nameInfo = string.Empty;
			IDictionary<string, string> TriggredSendDefinitionName = new Dictionary<string, string>();
			TriggredSendDefinitionName.Add("HashType", "TriggredSendDefinitionName");
			TriggredSendDefinitionName.Add(StandardFactPaths.ApplicationName, user.Application.Name);
			TriggredSendDefinitionName.Add("TemplateName", templateName);
			TriggredSendDefinitionName.Add("sendClassificationName", sendClassificationName);
			TriggredSendDefinitionName.Add("DateTime", DateTime.UtcNow.ToString("yyyyMMdd_HHmm"));
			HashEntityBase eTriggredSendDefinitionName = null;
			eTriggredSendDefinitionName = HashEntity.GetHashEntity(TriggredSendDefinitionName);

			nameInfo = TriggredSendDefinitionName[StandardFactPaths.ApplicationName] + "_" + TriggredSendDefinitionName["sendClassificationName"];

			return eTriggredSendDefinitionName.HashNumber.ToString();
		}
		public static ExactTarget.TriggeredSendDefinition GetTriggeredSendDefinition(User user, string hashNumber, string nameInfo, string templateName)
		{

			ExactTarget.TriggeredSendDefinition tempDef = new ExactTarget.TriggeredSendDefinition();
			tempDef.ApplicationId = user.Application.Id;
			tempDef.ApplicationName = user.Application.Name;
			tempDef.SubAccountName = AppCoordinatorHelper.GetApplicationSubAccountName(user);
			tempDef.TemplateName = templateName;
			tempDef.TriggredSendDefinitionInfo = nameInfo.Length > 64 ? nameInfo.Substring(0, 64) : nameInfo;
			tempDef.TriggredSendDefinitionName = hashNumber;
			tempDef.LockExpirationUtc = DateTime.UtcNow.AddSeconds(Properties.Settings.Default.TriggeredSendDefinitionLockSeconds);
			tempDef.StatusCheckIntervalMinutes = Properties.Settings.Default.TriggeredSendStatusCheckIntervalMinutes;
			tempDef.StatusExpirationUtc = DateTime.UtcNow.AddDays(AppCoordinatorHelper.GetTriggeredSendStatusExpirationIntervalDays(user));
			tempDef.TriggeredSendExpirationUtc = DateTime.UtcNow.AddHours(Properties.Settings.Default.TriggeredSendExpirationIntervalHours);
			tempDef.CustomerName = user.Customer.Name;
			tempDef.ProgramName = user.Program.Name;
			tempDef.ApplicationName = user.Application.Name;

			return tempDef;

		}
		/// <summary>
		/// Gets the send classification ID.
		/// </summary>
		/// <param name="classificationName">Name of the classification.</param>
		/// <returns></returns>
		public static string GetSendClassificationID(string classificationName)
		{
			ExactTargetWebReference.SimpleFilterPart sfp = new ExactTargetWebReference.SimpleFilterPart();
			sfp.Property = "Name";
			sfp.SimpleOperator = ExactTargetWebReference.SimpleOperators.equals;
			sfp.Value = new string[] { classificationName };

			// Action: Retrieve a list of all lists in an account
			// 1. Create the Retrieve Request and specify object and properties
			string requestID = null;
			ExactTargetWebReference.APIObject[] results = null;
			ExactTargetWebReference.RetrieveRequest rr = new ExactTargetWebReference.RetrieveRequest();

			//Specify Sub account to be used
			//if (default(int) != subAccount)
			//{
			//    ExactTargetWebReference.ClientID clientId = new ExactTargetWebReference.ClientID();

			//    clientId.PartnerClientKey = subAccountName;
			//    clientId.ID = subAccount;
			//    clientId.IDSpecified = true;

			//    //rr.ClientIDs = new ExactTargetWebReference.ClientID[1];
			//    rr.Options = new ExactTargetWebReference.RetrieveOptions();
			//    rr.Options.Client = clientId;


			//}

			rr.QueryAllAccounts = true;
			rr.QueryAllAccountsSpecified = true;


			rr.ObjectType = "SendClassification";
			rr.Properties = new string[] { "ObjectID", "Name" };
			rr.Filter = sfp;


			// 2. Send the Retrieve request using the Retrieve
			using (ExactTargetWebReference.SoapClient soapClient = new ExactTargetWebReference.SoapClient())
			{
				soapClient.ClientCredentials.UserName.UserName = Properties.Settings.Default.ExactTargetUserName;
				soapClient.ClientCredentials.UserName.Password = Properties.Settings.Default.ExactTargetPassword;

				string status = soapClient.Retrieve(rr, out requestID, out results);
			}


			if (results.Length != 1)
			{
				throw new Exception("GetSendClassificationID: Unexpected number of results returned. Count: " + results.Length + ". " + results.ToString());
			}

			ExactTargetWebReference.SendClassification sendClassification = (ExactTargetWebReference.SendClassification)results[0];

			return sendClassification.ObjectID;
		}

		public static ExactTarget.TriggeredSendDefinition GetActiveTriggeredSendDefinition(User user)
		{
			ExactTarget.TriggeredSendDefinition def;

			int triggeredSendAttempts = 2;
			do
			{
				triggeredSendAttempts--;

				def = TryActiveTriggeredSendDefinition(user);
				if (def != null)
				{
					Logging.Log("****************  Active definition retrieved",2);

					//Active definition retrieved
					break;
				}
				else
					Logging.Log("****************  CREATING Active definition: " + user.Application.Name,2);

				ExactTarget.TriggeredSendDefinition tempDef = new ExactTarget.TriggeredSendDefinition();

				tempDef.ApplicationId = user.Application.Id;
				tempDef.ApplicationName = user.Application.Name;

				tempDef.SubAccountName = AppCoordinatorHelper.GetApplicationSubAccountName(user);

				tempDef.TemplateName = AppCoordinatorHelper.GetApplicationEmailTemplateName(user);
				if (string.IsNullOrWhiteSpace(tempDef.TemplateName))
				{
					return null;
				}

				string sendClassificationName = AppCoordinatorHelper.GetApplicationSendClassificationName(user);
				if (string.IsNullOrWhiteSpace(sendClassificationName))
				{
					return null;
				}

				// Get the Hash for TriggredSendDefinitionName
				IDictionary<string, string> TriggredSendDefinitionName = new Dictionary<string, string>();
				TriggredSendDefinitionName.Add("HashType", "TriggredSendDefinitionName");
				TriggredSendDefinitionName.Add(StandardFactPaths.ApplicationName, user.Application.Name);
				TriggredSendDefinitionName.Add("TemplateName", tempDef.TemplateName);
				TriggredSendDefinitionName.Add("sendClassificationName", sendClassificationName);
				TriggredSendDefinitionName.Add("DateTime", DateTime.UtcNow.ToString("yyyyMMdd_HHmm"));
				string nameInfo = TriggredSendDefinitionName[StandardFactPaths.ApplicationName] + "_" + TriggredSendDefinitionName["sendClassificationName"];
				tempDef.TriggredSendDefinitionInfo = nameInfo.Length > 64 ? nameInfo.Substring(0,64) : nameInfo;
				HashEntityBase eTriggredSendDefinitionName = HashEntity.GetHashEntity(TriggredSendDefinitionName);
				tempDef.TriggredSendDefinitionName = eTriggredSendDefinitionName.HashNumber.ToString();
				tempDef.LockExpirationUtc = DateTime.UtcNow.AddSeconds(Properties.Settings.Default.TriggeredSendDefinitionLockSeconds);
				tempDef.StatusCheckIntervalMinutes = Properties.Settings.Default.TriggeredSendStatusCheckIntervalMinutes;
				tempDef.StatusExpirationUtc = DateTime.UtcNow.AddDays(AppCoordinatorHelper.GetTriggeredSendStatusExpirationIntervalDays(user));
				tempDef.TriggeredSendExpirationUtc = DateTime.UtcNow.AddHours(Properties.Settings.Default.TriggeredSendExpirationIntervalHours);

				try
				{
					//Try to get a lock in order to create definition

					//Create definition
					int subAccount; ;
					int.TryParse(tempDef.SubAccountName, out subAccount);

					bool bCreated = true;
					bCreated=CreateTriggeredSendDefinition(tempDef, sendClassificationName, subAccount);
					if (bCreated)
					{
						string triggeredSendId = GetTriggeredSendDefinitionId(tempDef.TriggredSendDefinitionName);
						tempDef.ExactTargetTriggeredSendDefinitionId = (string)triggeredSendId;
						tempDef.CustomerName = user.Customer.Name;
						tempDef.ProgramName = user.Program.Name;
						tempDef.ApplicationName = user.Application.Name;
						CreateAndLockTriggeredSendDefinition(tempDef);
						def = tempDef;
					}
				}
				catch (Exception e)
				{
					if (e.Message.Contains("The specified queue does not exist for this wsdl version"))
					{
						string tableName = string.Format("{0}.{1}.{2}",
								 user.Customer.Name,
								 user.Program.Name,
								 user.Application.Name
									);
						string message = string.Format("EXCEPTION: CreateAndLockTriggeredSendDefinition {0} {1}", tableName, e.Message);
						throw new Exception(message);
					}
					Logging.Log(e.Message,1);
					continue;
				}

			} while (def == null && triggeredSendAttempts > 0);

			return def;
		}
		public static EmailJobResult SendEmailsAsync(ExactTarget.TriggeredSendDefinition ActiveTriggeredSendDefinition, EmailJob job)
		{
			EmailJobResult result = null;

			Logging.Log(String.Format("{0} SendQueue.SendEmailsAsync().", job.User.Application.Id),2);

			//Update TriggeredSendDefinitionId in all jobs
			job.TriggeredSendDefinitionId = ActiveTriggeredSendDefinition.TriggeredSendDefinitionId;

			//Get list of subscribers
			ExactTargetWebReference.Subscriber subscriber = job.Subscriber;
			try
			{
				int subAccount; ;
				int.TryParse(ActiveTriggeredSendDefinition.SubAccountName, out subAccount);

				if (QueueEmail(ActiveTriggeredSendDefinition, subscriber, subAccount))
				{
					result = new EmailJobResult();
					DateTime now = DateTime.UtcNow;

					result.JobId = job.JobId;
					result.EmailResult = "PENDING";
					//result.TriggeredDefinitionId = (long)job.TriggeredSendDefinitionId;
					result.ResultDate = now;
					result.CustomerName = job.User.Customer.Name;
					result.ProgramName = job.User.Program.Name;
					result.ApplicationName = job.User.Application.Name;
					result.ApplicationId = job.User.Application.Id;
				}
			}
			catch (Exception e)
			{
				Logging.Log(e.Message,1);
				//NocAlertHelper.CreateNocAlert(NocAlerts.NocAlertsClientLib.Severity.Error, -1, "Send Emails Error", e);
			}
			return result;
		}
		public static Dictionary<string, List<EmailJobResult>> SendEmailsAsync(List<EmailJob> currentJobs, TriggeredSendDefinition ActiveTriggeredSendDefinition, int batchToET, out string errorMessage)
		{
			errorMessage = string.Empty;
			List<EmailJobResult> emailResultsList = new List<EmailJobResult>();
			Dictionary<string, ExactTargetWebReference.CreateResult[]> results = new Dictionary<string, ExactTargetWebReference.CreateResult[]>();
			Dictionary<string, List<EmailJobResult>> resultList = new Dictionary<string, List<EmailJobResult>>();

			if (ActiveTriggeredSendDefinition == null) throw new ArgumentNullException("SendEmailsAsync: ActiveTriggeredSendDefinition = null");

			// get the list of email job users as Exact Target subscribers
			List<ExactTargetWebReference.Subscriber> subscribers = (from j in currentJobs.AsParallel()
																	where !(j.Subscriber.EmailAddress.EndsWith("@fakeemailprovider.com") || j.User.Test==true)
																	select j.Subscriber).ToList<ExactTargetWebReference.Subscriber>();
			string statusMessage = "noerror";

			int ProcessCount = 0;
			while (ProcessCount < subscribers.Count)
			{
				// get a batch of users / subscribers
				List<ExactTargetWebReference.Subscriber> subscribersExactTarget = subscribers.Skip(ProcessCount).Take(batchToET).ToList();

				if (subscribersExactTarget.Count > 0)
				{
					// parse the Exact Target sub-account value
					// send the batch of triggered send definitions and subscribers to Exact Target
					trace(string.Format("Start QueueEmail_V2: {0}", DateTime.UtcNow));
					int subAccount; ;
					int.TryParse(ActiveTriggeredSendDefinition.SubAccountName, out subAccount);
					results = QueueEmail_V2(ActiveTriggeredSendDefinition, subscribersExactTarget, subAccount);
					trace(string.Format("End QueueEmail_V2: {0}", DateTime.UtcNow));
				}

				string sScrubbedvalue = string.Empty;
				long jobId = 0;
				bool found = false;
				trace(string.Format("Start SendEmailsAsync Foreach loop: {0}", DateTime.UtcNow));
				foreach (KeyValuePair<string, Eliza.Services.EmailProvider.ExactTarget.ExactTargetWebReference.CreateResult[]> result in results)
				{
					statusMessage = result.Key;
					if (statusMessage == "error")
					{
						trace(string.Format("SendEmailsAsync Foreach loop assign result.Value to emailRsults: {0}", DateTime.UtcNow));
						Eliza.Services.EmailProvider.ExactTarget.ExactTargetWebReference.CreateResult[] emailResults = result.Value;
						trace(string.Format("SendEmailsAsync Foreach loop End result.Value to emailRsults: {0}", DateTime.UtcNow));
						trace(string.Format("SendEmailsAsync For loop starts : {0}", DateTime.UtcNow));
						if (((Eliza.Services.EmailProvider.ExactTarget.ExactTargetWebReference.TriggeredSendCreateResult)(emailResults[0])).SubscriberFailures != null)
						{
							int iSubcount = ((Eliza.Services.EmailProvider.ExactTarget.ExactTargetWebReference.TriggeredSendCreateResult)(emailResults[0])).SubscriberFailures.Length;
							for (int emailResult = 0; emailResult <
												iSubcount; emailResult++)
							{
								trace(string.Format("SendEmailsAsync if statement Subscriber.Attributes  : {0}", DateTime.UtcNow));
								if (!string.IsNullOrWhiteSpace(((Eliza.Services.EmailProvider.ExactTarget.ExactTargetWebReference.TriggeredSendCreateResult)(emailResults[0])).SubscriberFailures[emailResult].Subscriber.Attributes[0].Value))
								{
									trace(string.Format("SendEmailsAsync assign to  sScrubbedvalue  : {0}", DateTime.UtcNow));
									sScrubbedvalue = ((Eliza.Services.EmailProvider.ExactTarget.ExactTargetWebReference.TriggeredSendCreateResult)(emailResults[0])).SubscriberFailures[emailResult].Subscriber.Attributes[0].Value;


									jobId = 0;
									found = long.TryParse(sScrubbedvalue, out jobId);
									if (found)
									{
										EmailJobResult job = new EmailJobResult();
										job.JobId = jobId;
										job.statusMessage = emailResults[0].StatusMessage;
										if (!string.IsNullOrWhiteSpace(((Eliza.Services.EmailProvider.ExactTarget.ExactTargetWebReference.TriggeredSendCreateResult)(emailResults[0])).SubscriberFailures[emailResult].ErrorDescription))
										{
											trace(string.Format("SendEmailsAsync add to job.errorDescription  : {0}", DateTime.UtcNow));
											job.errorDescription = ((Eliza.Services.EmailProvider.ExactTarget.ExactTargetWebReference.TriggeredSendCreateResult)(emailResults[0])).SubscriberFailures[emailResult].ErrorDescription;
											job.errorCode = GetErrorCode(job.errorDescription);
										}
										trace(string.Format("SendEmailsAsync add to emailResultList : {0}", DateTime.UtcNow));
										emailResultsList.Add(job);
									}
								}
								
							}
							trace(string.Format("SendEmailsAsync For loop ends : {0}", DateTime.UtcNow));
						}
						else
						{
							errorMessage = emailResults[0].StatusMessage + " ErrorCodeID:" + emailResults[0].ErrorCode;
						}
					}
					
				}
				trace(string.Format("End SendEmailsAsync Foreach loop: {0}", DateTime.UtcNow));
				ProcessCount = ProcessCount + batchToET;
			}

			List<EmailJob> simuEmailJobs = currentJobs.Where(c => (c.Subscriber.EmailAddress.EndsWith("@fakeemailprovider.com") || c.User.Test==true )).ToList();

			if (simuEmailJobs.Count() > 0)
			{
				Eliza.Services.EmailProvider.ExactTarget.ExactTargetSimulator.ExactTargetSimulator.SimulateJobs(simuEmailJobs);
			}
			resultList.Add(statusMessage, emailResultsList);

			return resultList;
		}

		public static List<EmailJobResult> CheckResultsForTriggeredSendDefinition(ExactTarget.TriggeredSendDefinition def)
		{
			List<EmailJobResult> results = new List<EmailJobResult>();

			if (def == null) return results;
			if (def.TriggeredSendDefinitionId == null || def.TriggeredSendDefinitionId == default(long))
			{
				Logging.Log("NO TriggeredSendDefinitionId in TriggeredSendDefinition",1);
				//NocAlertHelper.CreateNocAlert(NocAlerts.NocAlertsClientLib.Severity.Warning, def.ApplicationId, "NO TriggeredSendDefinitionId in TriggeredSendDefinition", "TriggredSendDefinitionName: " + def.TriggredSendDefinitionName);
			}

			if (!string.IsNullOrWhiteSpace(def.ExactTargetTriggeredSendDefinitionId))
			{
				results = CheckResults(def.ExactTargetTriggeredSendDefinitionId);
				results.ForEach(r => r.CustomerName = def.CustomerName);
				results.ForEach(r => r.ProgramName = def.ProgramName);
				results.ForEach(r => r.ApplicationName = def.ApplicationName);
			}

			return results;
		}
		private static string GetErrorCode(string errorDescription)
		{
			string code = string.Empty;
			Regex r1 = new Regex("\\d+");
			Match m1 = r1.Match(errorDescription);
			if (m1.Success)
			{
				code = m1.Value;
			}
			return code;
		}
		private static void trace(string msg, int level = 2)
		{
#if LOGGING
			Logging.Log(msg, level);
#endif
		}
		public static ExactTarget.TriggeredSendDefinition TryActiveTriggeredSendDefinition(User user)
		{

			if (user == null) throw new ArgumentNullException("TryActiveTriggeredSendDefinition: User");
			if (string.IsNullOrWhiteSpace(user.Customer.Name)) throw new ArgumentNullException("TryActiveTriggeredSendDefinition: User.Customer.Name");
			if (string.IsNullOrWhiteSpace(user.Program.Name)) throw new ArgumentNullException("TryActiveTriggeredSendDefinition: User.Program.Name");
			if (string.IsNullOrWhiteSpace(user.Application.Name)) throw new ArgumentNullException("TryActiveTriggeredSendDefinition: User.Application.Name");

            int visibilityTimeout = 0;
            int maxMessages = 1;
            int messageRetentionPeriod = 604800; // the value is 7 days in seconds 
            int waitTimeSeconds = 5;

			try
			{
				string triggeredSendDefinitionXml = "";
				Dictionary<string, string> messages = SQS.SQSCache
                                                      (AppCoordinatorHelper.EnvironmentAndProcess["Environment"]).GetFromSQS(
                                                      string.Format("TriggeredSends_{0}_{1}", user.Program.Name, user.Application.Name),
                                                      visibilityTimeout, messageRetentionPeriod, waitTimeSeconds, maxMessages);

				foreach (KeyValuePair<string, string> msg in messages)
					triggeredSendDefinitionXml = msg.Value;

				if (string.IsNullOrWhiteSpace(triggeredSendDefinitionXml))
					return null;

				return ExactTarget.TriggeredSendDefinition.FromXml(triggeredSendDefinitionXml);
			}
			catch (Exception e)
			{
				string errorMessage = "TryActiveTriggeredSendDefinition: " + e.Message;
				throw new Exception(errorMessage);
			}

		}
       
        public static void CreateAndLockTriggeredSendDefinition(ExactTarget.TriggeredSendDefinition triggeredSendDefinition)
		{
			if (triggeredSendDefinition == null) throw new ArgumentNullException("triggeredSendDefinition");
			//if (triggeredSendDefinition.ApplicationId == default(int)) throw new ArgumentNullException("triggeredSendDefinition.ApplicationId");
			if (triggeredSendDefinition.TriggeredSendExpirationUtc == null || triggeredSendDefinition.TriggeredSendExpirationUtc == default(DateTime)) throw new ArgumentNullException("triggeredSendDefinition.TriggeredSendExpirationUtc");
			if (string.IsNullOrWhiteSpace(triggeredSendDefinition.TemplateName)) throw new ArgumentNullException("triggeredSendDefinition.TemplateName");
			if (string.IsNullOrWhiteSpace(triggeredSendDefinition.TriggredSendDefinitionName)) throw new ArgumentNullException("triggeredSendDefinition.TriggredSendDefinitionName");
			if (triggeredSendDefinition.LockExpirationUtc == null || triggeredSendDefinition.LockExpirationUtc == default(DateTime)) throw new ArgumentNullException("triggeredSendDefinition.LockExpirationUtc");
			if (triggeredSendDefinition.StatusExpirationUtc == null || triggeredSendDefinition.StatusExpirationUtc == default(DateTime)) throw new ArgumentNullException("triggeredSendDefinition.StatusExpirationUtc");
			if (triggeredSendDefinition.StatusCheckIntervalMinutes == default(int)) throw new ArgumentNullException("triggeredSendDefinition.StatusCheckIntercalMinutes");
			if (string.IsNullOrWhiteSpace(triggeredSendDefinition.CustomerName)) throw new ArgumentNullException("triggeredSendDefinition.CustomerName");
			if (string.IsNullOrWhiteSpace(triggeredSendDefinition.ProgramName)) throw new ArgumentNullException("triggeredSendDefinition.ProgramName");
			if (string.IsNullOrWhiteSpace(triggeredSendDefinition.ApplicationName)) throw new ArgumentNullException("triggeredSendDefinition.ApplicationName");

			try
			{
				string triggeredSendDefinitionXml = triggeredSendDefinition.ToXml();
                SQS.SQSCache(AppCoordinatorHelper.EnvironmentAndProcess["Environment"]).WriteToSQS(
                    string.Format("TriggeredSends_{0}_{1}", triggeredSendDefinition.ProgramName, triggeredSendDefinition.ApplicationName),
                    triggeredSendDefinitionXml, 0,
                    604800); // 7 day in seconds // 
				SQS.SQSCache(AppCoordinatorHelper.EnvironmentAndProcess["Environment"]).WriteToSQS(
					"ActiveTriggeredSends",
					triggeredSendDefinitionXml, 0,
					1209600); // 14 days in seconds
			}
			catch (Exception ex)
			{

				string errorMsg = string.Format("EXCEPTION: CreateAndLockTriggeredSendDefinition: {0}", ex.Message);
				throw new Exception(errorMsg);
			}
		}
	}

	public enum EmailResult
	{
		// Summary:
		//     Delivery attempt bounced. Refer to the corresponding EmailBounceReason
		//     for further detail.  A block bounce occurs when the email server rejects
		//     the email due to filter issues.
		BLOCKBOUNCE = 0,
		//
		// Summary:
		//     User followed link in email.
		CLICKED = 1,
		//
		// Summary:
		//     The record failed to import. There was no attempt to send an email.
		FI = 2,
		//
		// Summary:
		//     The email was forwarded to another address.
		FORWARDED = 3,
		//
		// Summary:
		//     Delivery attempt bounced. Refer to the corresponding EmailBounceReason
		//     for further detail.  A hard bounce occurs when the email server rejects the
		//     email due to permanent conditions (this typically results when "user unknown"
		//     or "domain not found" errors occur).
		HARDBOUNCE = 4,
		//
		// Summary:
		//     Email delivered, but not known to have been be opened.
		NOTOPENED = 5,
		//
		// Summary:
		//     Email delivered and known to be have been opened.
		OPENED = 6,
		//
		// Summary:
		//     Delivery attempt bounced. Refer to the corresponding EmailBounceReason
		//     for further detail.  A soft bounce occurs when the email server rejects the
		//     email due to a seemingly temporary condition, such as a full inbox. When
		//     that happens, the application will retry sending the email
		SOFTBOUNCE = 7,
		//
		// Summary:
		//     Delivery attempt bounced. Refer to the corresponding EmailBounceReason
		//     for further detail.  A technical bounce occurs when the email server rejects
		//     the email due to technical errors, such as a data format or network error.
		TECHNICALBOUNCE = 8,
		//
		// Summary:
		//     Delivery attempt bounced. Refer to the corresponding EmailBounceReason
		//     for further detail.
		UNKNOWNBOUNCE = 9,
		//
		// Summary:
		//     The email address was unsubscribed. There was no attempt to send an email.
		UNSUBSCRIBED = 10,
		//
		// Summary:
		//     Delivery attempt bounced. Refer to the corresponding EmailBounceReason
		//     for further detail.  A hard bounce occurs when the email server rejects the
		//     email due to permanent conditions (this typically results when "user unknown"
		//     or "domain not found" errors occur). In HARDBOUNCED the email will be blacklisted 
		//    will in HARDBOUNCETEST should not be blacklisted
		HARDBOUNCE_TEST = 11
	}

	public enum EmailBounceReason
	{
		// Summary:
		//     Message lacks required authentication.
		AUTHENTICATION = 0,
		//
		// Summary:
		//     IP address is on a blacklist.
		BLACKLIST = 1,
		//
		// Summary:
		//     Your email is blocked due to complaints.
		COMPLAINT = 2,
		//
		// Summary:
		//     Message was filtered due to content.
		CONTENT = 3,
		//
		// Summary:
		//     Domain is bad or non-existent.
		DOMAIN_UNKNOWN = 4,
		//
		// Summary:
		//     Email is blocked due to the high quantity/percentage of unknown or inactive
		//     addresses on your list.
		HIGH_UNKNOWN_ADDRESS_PERCENTAGE = 5,
		//
		// Summary:
		//     Address is temporarily unavailable as recipient’s mailbox is inactive or
		//     temporarily disabled.
		INACTIVE_ACCOUNT = 6,
		//
		// Summary:
		//     Recipient’s mailbox is full or has exceeded storage allocation.
		MAILBOX_FULL = 7,
		//
		// Summary:
		//     Connection lost or timed out during delivery.
		NETWORK_ERROR = 8,
		//
		// Summary:
		//     If EmailResult
		//     is EmailResult.SOFTBOUNCE,
		//     then mailbox is temporarily unavailable or indecipherable bounce message
		//     received.  If EmailResult
		//     is EmailResult.HARDBOUNCE,
		//     then address is invalid and/or failure is permanent per bounce message.
		OTHER = 9,
		//
		// Summary:
		//     Receiving email server is temporarily overwhelmed with delivery attempts
		//     from you and other senders.
		SERVER_TOO_BUSY = 10,
		//
		// Summary:
		//     Temporary failure at the receiving domain.
		TEMPORARY_DOMAIN_FAILURE = 11,
		//
		// Summary:
		//     Unknown reason.
		UNKNOWN = 12,
		//
		// Summary:
		//     Emails containing your URLs are blocked.
		URL_BLOCK = 13,
		//
		// Summary:
		//     Address is invalid and/or failure is permanent per bounce message.
		USER_UNKNOWN = 14,
		//
		// Summary:
		//     Email is rejected to formatting or line length errors.
		DATA_FORMAT_ERROR = 15,
	}
}
