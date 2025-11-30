using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Data;
using System.Drawing;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;

using EmailProvider = Eliza.Services.EmailProvider;

namespace ExactTargetSpike
{
	public partial class Form1 : Form
	{
		private static string defaultSenderName = "Default Nova Sender Profile";
		private static string defaultSenderEmailAddress = "nova.sender@elizacorp.com";
		private static string defaultReceiverEmailAddress = "rlane@elizacorp.com";
		private static string defaultSubject = "A default message for you...";
		private static string defaultHTMLEmailBody = "<b>Hey!</b> Here is a message for you.";

		public Form1()
		{
			InitializeComponent();
			this.textBoxReceiverEmailAddress.Text = defaultReceiverEmailAddress;
			this.textBoxSenderName.Text = defaultSenderName;
			this.textBoxSenderEmailAddress.Text = defaultSenderEmailAddress;
			this.textBoxSubject.Text = defaultSubject;
			this.textBoxHTMLEmailBody.Text = defaultHTMLEmailBody;
		}

		private void buttonGo_Click(object sender, EventArgs e)
		{
			try
			{
				using (EmailProvider.ExactTarget.ExactTargetWebReference.SoapClient exactTarget = new EmailProvider.ExactTarget.ExactTargetWebReference.SoapClient())
				{
					string statusValue;
					string statusMessage;
					string requestID;

					exactTarget.ClientCredentials.UserName.UserName = EmailProvider.Properties.Settings.Default.ExactTargetUserName;
					exactTarget.ClientCredentials.UserName.Password = EmailProvider.Properties.Settings.Default.ExactTargetPassword;

					EmailProvider.ExactTarget.ExactTargetWebReference.SystemStatusResult[] results = exactTarget.GetSystemStatus(
						new EmailProvider.ExactTarget.ExactTargetWebReference.SystemStatusOptions(), 
						out statusValue, 
						out statusMessage, 
						out requestID);

					if (results.Length != 1)
					{
						throw new Exception("Unexpected number of results returned. Count: " + results.Length + ". " + results.ToString());
					}

					this.textBoxResults.Text = requestID + " : " + statusValue + " " + statusMessage;
					this.textBoxResults.Refresh();

					foreach (EmailProvider.ExactTarget.ExactTargetWebReference.SystemStatusResult result in results)
					{
						string conversationId = result.ConversationID;
						int errorCode = result.ErrorCode;
						bool errorCodeSpecified = result.ErrorCodeSpecified;
						int ordinalID = result.OrdinalID;
						bool ordinalIDSpecified = result.OrdinalIDSpecified;
						string overallStatusCode = result.OverallStatusCode;
						string reqID = result.RequestID;
						EmailProvider.ExactTarget.ExactTargetWebReference.RequestType reqType = result.RequestType;
						bool reqTypeSpecified = result.RequestTypeSpecified;
						string resultDetailXML = result.ResultDetailXML;
						string resultType = result.ResultType;
						string sCode = result.StatusCode;
						string sMessage = result.StatusMessage;
						EmailProvider.ExactTarget.ExactTargetWebReference.SystemStatusType statusType = result.SystemStatus;
					}
				}
			}
			catch (Exception x)
			{
				this.textBoxResults.Text = x.Message;
				while (x != null)
				{
					string m = x.Message;
					x = x.InnerException;
				}
			}
		}

		private void buttonSendAnEmail_Click(object sender, EventArgs e)
		{
			try
			{
				// end to end triggered send creation / activation / email send
				// from example code found at https://developer.salesforce.com/docs/atlas.en-us.noversion.mc-apis.meta/mc-apis/creating_a_triggered_email_campaign_workflow.htm

				// status stuff
				string status;
				string requestID;

				// new GUID to use for uniquely identifying the triggered send
				string customerKey = Guid.NewGuid().ToString();

				// create the triggered send definition at exact target
				EmailProvider.ExactTarget.ExactTargetWebReference.TriggeredSendDefinition tsd = new EmailProvider.ExactTarget.ExactTargetWebReference.TriggeredSendDefinition();
				tsd.Name = "TSD_NovaEmail_" + customerKey;
				tsd.CustomerKey = customerKey;
				tsd.Description = "Triggered send definition for NovaEmail with customer key " + customerKey;
				tsd.IsMultipart = true;
				tsd.IsMultipartSpecified = true;
				tsd.IsWrapped = true;
				tsd.IsWrappedSpecified = true;

				// specify the subscriber list 
				EmailProvider.ExactTarget.ExactTargetWebReference.List list = new Eliza.Services.EmailProvider.ExactTarget.ExactTargetWebReference.List();
				list.ID = 1519100;
				list.IDSpecified = true;
				tsd.List = list;
//				tsd.AutoAddSubscribers = true;
//				tsd.AutoAddSubscribersSpecified = true;
				tsd.AutoUpdateSubscribers = true;
				tsd.AutoUpdateSubscribersSpecified = true;
				// specify the email definition to use for the triggered send
				EmailProvider.ExactTarget.ExactTargetWebReference.Email email = new EmailProvider.ExactTarget.ExactTargetWebReference.Email();
				email.ID = 2568605;
				email.IDSpecified = true;
				email.Subject = "This subject line dynamically inserted into the email definition......";
				tsd.Email = email;

				// specify the send classification to use for the triggered send
				EmailProvider.ExactTarget.ExactTargetWebReference.SendClassification sc = new EmailProvider.ExactTarget.ExactTargetWebReference.SendClassification();
				sc.CustomerKey = "NOVA_SC";
				tsd.SendClassification = sc;

				using (EmailProvider.ExactTarget.ExactTargetWebReference.SoapClient exactTarget = new EmailProvider.ExactTarget.ExactTargetWebReference.SoapClient())
				{
					exactTarget.ClientCredentials.UserName.UserName = EmailProvider.Properties.Settings.Default.ExactTargetUserName;
					exactTarget.ClientCredentials.UserName.Password = EmailProvider.Properties.Settings.Default.ExactTargetPassword;

					EmailProvider.ExactTarget.ExactTargetWebReference.CreateResult[] results = exactTarget.Create(
						new EmailProvider.ExactTarget.ExactTargetWebReference.CreateOptions(),
						new EmailProvider.ExactTarget.ExactTargetWebReference.APIObject[] { tsd },
						out requestID,
						out status);

					if (results.Length < 1)
					{
						throw new Exception("NO RESULTS FOR CREATE TRIGGERED SEND");
					}

					if (status != "OK")
					{
						throw new Exception("CREATE TRIGGERED SEND REQUEST FAILED : " + results[0].StatusMessage);
					}
				}


				// activate the triggered send definition
				tsd = new Eliza.Services.EmailProvider.ExactTarget.ExactTargetWebReference.TriggeredSendDefinition();
				tsd.CustomerKey = customerKey;
				tsd.TriggeredSendStatus = Eliza.Services.EmailProvider.ExactTarget.ExactTargetWebReference.TriggeredSendStatusEnum.Active;
				tsd.TriggeredSendStatusSpecified = true;

				status = null;
				requestID = null;

				using (EmailProvider.ExactTarget.ExactTargetWebReference.SoapClient exactTarget = new EmailProvider.ExactTarget.ExactTargetWebReference.SoapClient())
				{
					exactTarget.ClientCredentials.UserName.UserName = EmailProvider.Properties.Settings.Default.ExactTargetUserName;
					exactTarget.ClientCredentials.UserName.Password = EmailProvider.Properties.Settings.Default.ExactTargetPassword;

					EmailProvider.ExactTarget.ExactTargetWebReference.UpdateResult[] results = exactTarget.Update(
						new EmailProvider.ExactTarget.ExactTargetWebReference.UpdateOptions(),
						new EmailProvider.ExactTarget.ExactTargetWebReference.APIObject[] { tsd },
						out requestID,
						out status);

					if (results.Length < 1)
					{
						throw new Exception("NO RESULTS FOR MAKE TRIGGERED SEND ACTIVE");
					}

					if (status != "OK")
					{
						throw new Exception("MAKE TRIGGERED SEND ACTIVE REQUEST FAILED : " + results[0].StatusMessage);
					}
				}

				// use the active triggered send to send an email to someone
				// make a subscriber
				EmailProvider.ExactTarget.ExactTargetWebReference.Subscriber subscriber = new EmailProvider.ExactTarget.ExactTargetWebReference.Subscriber();
				subscriber.EmailAddress = this.textBoxReceiverEmailAddress.Text;
				subscriber.SubscriberKey = this.textBoxReceiverEmailAddress.Text;

				List<EmailProvider.ExactTarget.ExactTargetWebReference.Attribute> attributes = new List<EmailProvider.ExactTarget.ExactTargetWebReference.Attribute>();
				EmailProvider.ExactTarget.ExactTargetWebReference.Attribute fullname = new EmailProvider.ExactTarget.ExactTargetWebReference.Attribute();
				fullname.Name = "Full Name";
				fullname.Value = "Russell Lane";
				attributes.Add(fullname);
				EmailProvider.ExactTarget.ExactTargetWebReference.Attribute lastname = new EmailProvider.ExactTarget.ExactTargetWebReference.Attribute();
				lastname.Name = "Last Name";
				lastname.Value = "Lane";
				attributes.Add(lastname);
				EmailProvider.ExactTarget.ExactTargetWebReference.Attribute firstname = new EmailProvider.ExactTarget.ExactTargetWebReference.Attribute();
				firstname.Name = "First Name";
				firstname.Value = "Russell";
				attributes.Add(firstname);
				EmailProvider.ExactTarget.ExactTargetWebReference.Attribute userid = new EmailProvider.ExactTarget.ExactTargetWebReference.Attribute();
				userid.Name = "UserID";
				userid.Value = "rlane";
				attributes.Add(userid);
				EmailProvider.ExactTarget.ExactTargetWebReference.Attribute lob = new EmailProvider.ExactTarget.ExactTargetWebReference.Attribute();
				lob.Name = "LineOfBusiness";
				lob.Value = "Nova Development";
				attributes.Add(lob);
				EmailProvider.ExactTarget.ExactTargetWebReference.Attribute emailaddress = new EmailProvider.ExactTarget.ExactTargetWebReference.Attribute();
				emailaddress.Name = "EMAIL";
				//emailaddress.Value = "russell.lane@outlook.com";
				emailaddress.Value = this.textBoxReceiverEmailAddress.Text;
				attributes.Add(emailaddress);
				EmailProvider.ExactTarget.ExactTargetWebReference.Attribute htmlbody = new EmailProvider.ExactTarget.ExactTargetWebReference.Attribute();
				htmlbody.Name = "HTML__BODY";
				//htmlbody.Value = "<b>Hey there</b>, here is a message for you.";
				htmlbody.Value = this.textBoxHTMLEmailBody.Text;
				attributes.Add(htmlbody);
				EmailProvider.ExactTarget.ExactTargetWebReference.Attribute subject = new EmailProvider.ExactTarget.ExactTargetWebReference.Attribute();
				subject.Name = "Subject";
				//subject.Value = "The subject of the email";
				subject.Value = this.textBoxSubject.Text;
				attributes.Add(subject);
				EmailProvider.ExactTarget.ExactTargetWebReference.Attribute sendername = new EmailProvider.ExactTarget.ExactTargetWebReference.Attribute();
				sendername.Name = "SenderName";
				//sendername.Value = "Dynamic Sender Name";
				sendername.Value = this.textBoxSenderName.Text;
				attributes.Add(sendername);
				EmailProvider.ExactTarget.ExactTargetWebReference.Attribute senderemail = new EmailProvider.ExactTarget.ExactTargetWebReference.Attribute();
				senderemail.Name = "SenderEmail";
				//senderemail.Value = "V7b9b13@gmail.com";
				senderemail.Value = this.textBoxSenderEmailAddress.Text;
				attributes.Add(senderemail);
				subscriber.Attributes = attributes.ToArray();

				tsd = new EmailProvider.ExactTarget.ExactTargetWebReference.TriggeredSendDefinition();
				tsd.CustomerKey = customerKey;

				EmailProvider.ExactTarget.ExactTargetWebReference.TriggeredSend ts = new EmailProvider.ExactTarget.ExactTargetWebReference.TriggeredSend();
				ts.TriggeredSendDefinition = tsd;
				ts.Subscribers = new EmailProvider.ExactTarget.ExactTargetWebReference.Subscriber[] { subscriber };

				status = null;
				requestID = null;

				using (EmailProvider.ExactTarget.ExactTargetWebReference.SoapClient exactTarget = new EmailProvider.ExactTarget.ExactTargetWebReference.SoapClient())
				{
					exactTarget.ClientCredentials.UserName.UserName = EmailProvider.Properties.Settings.Default.ExactTargetUserName;
					exactTarget.ClientCredentials.UserName.Password = EmailProvider.Properties.Settings.Default.ExactTargetPassword;

					EmailProvider.ExactTarget.ExactTargetWebReference.CreateResult[] results = exactTarget.Create(
						new EmailProvider.ExactTarget.ExactTargetWebReference.CreateOptions(),
						new EmailProvider.ExactTarget.ExactTargetWebReference.APIObject[] { ts },
						out requestID,
						out status);

					if (results.Length < 1)
					{
						throw new Exception("NO RESULTS FOR TRIGGERED SEND EMAIL REQUEST");
					}

					if (status != "OK")
					{
						throw new Exception("TRIGGERED SEND EMAIL REQUEST FAILED : " + results[0].StatusMessage);
					}
				}
				this.textBoxResults.Text = requestID + " : " + status;
			}
			catch (Exception x)
			{
				this.textBoxResults.Text = x.Message;
				while (x != null)
				{
					string s = x.Message;
					x = x.InnerException;
				}
			}
		}
	}
}
