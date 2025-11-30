using Amazon.S3.Model;
using Eliza.CloudX.AmazonWebServices.AwsDataAccess;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaDataAccess.Applications;
using Eliza.Nova.Common.NovaDataAccess.Programs;
using Eliza.Nova.Common.NovaDataAccess.Versioning;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.IO;
using System.Text;
using System.Text.RegularExpressions;

namespace Eliza.Nova.Common.Publishing
{
    public class EmailApplicationPublisher : ApplicationPublisher
    {
        // quick hack to get images from html content
        private List<string> GetImagesToCopyFromEmailContent(EmailModule module)
        {
            List<string> imagesToCopy = new List<string>();
            Dictionary<string, string> htmlContent = (module as EmailModule).HtmlContent;
            foreach (KeyValuePair<string, string> kvp in htmlContent)
            {
                int endIndex = -1;
                int index = kvp.Value.ToLower().IndexOf("<img ");
                while ((index > -1) && (index < kvp.Value.Length - 1))
                {
                    endIndex = kvp.Value.IndexOf(">", index);
                    if (endIndex > -1)
                    {
                        string s = kvp.Value.Substring(index, endIndex - index + 1);
                        Regex regex2 = new Regex("src[ ]*=[ ]*\".*?\"");
                        MatchCollection m2c = regex2.Matches(s);
                        foreach (Match m2 in m2c)
                        {
                            string image = m2.Value.Substring(m2.Value.IndexOf("\"")).Trim('\"');
                            if (image.Contains(ConfigurationManager.AppSettings["Image.Bucket"]) && (imagesToCopy.Contains(image) == false))
                                imagesToCopy.Add(image);
                        }
                        index = endIndex + 1;
                    }
                }

            }
            return imagesToCopy;
        }

        private void UploadImages(string customerProgramApp, int versionNumber, List<string> imagesToCopy)
        {
            if ((customerProgramApp.Length > 0) && (imagesToCopy.Count > 0))
            {
                //upload image from image library to public place
                S3 imageLibraryS3 = S3.S3Cache(ConfigurationManager.AppSettings["Image.Environment"]);
                S3 publicImageLibraryS3 = S3.S3Cache(ConfigurationManager.AppSettings["Public.Image.Environment"]);

                for (int i = 0; i < imagesToCopy.Count; i++)
                {
                    // imagesToCopy has full url so only copy filename portion for key parameter
                    string key = imagesToCopy[i].Substring(imagesToCopy[i].LastIndexOf("/") + 1);
                    GetObjectResponse responseObject = imageLibraryS3.GetWavStream(ConfigurationManager.AppSettings["Image.Bucket"], key, null, null);
                    if (responseObject != null)
                    {
                        byte[] imageData = null;
                        using (Stream stream = responseObject.ResponseStream)
                        {
                            byte[] buffer = new byte[16384];
                            using (MemoryStream ms = new MemoryStream())
                            {
                                int read;
                                while ((read = stream.Read(buffer, 0, buffer.Length)) > 0)
                                    ms.Write(buffer, 0, read);

                                imageData = ms.ToArray();
                            }

                            StringBuilder imagePath = new StringBuilder();
                            imagePath.Append(customerProgramApp);
                            imagePath.Append("/");
                            imagePath.Append(versionNumber.ToString());
                            imagePath.Append("/");
                            imagePath.Append(key);
                            publicImageLibraryS3.UploadBytes(ConfigurationManager.AppSettings["Public.Image.Bucket"], imageData, imagePath.ToString());
                        }
                    }
                }
            }
        }
        /// <summary>
        /// Publish an email app by writing the serialized appversion to the cloud coordinator
        /// under the 'NovaApplication' key. Copy images that are referenced in the image library to
        /// a publicly accessible place and update references to them.
        /// </summary>
        /// </summary>
        /// <param name="applicationId">Id of email app</param>
        /// <param name="versionId">version number of email app</param>
        public string Publish(string username, int applicationId, int versionId)
        {
            string retval = String.Empty;
            string applicationName = ApplicationDataAccess.Name(applicationId);

            if (string.IsNullOrWhiteSpace(applicationName))
                retval = string.Format("Application {0} was not found.", applicationName);
            else
            {
                AppVersion appVersion = null;
                if (versionId == 0)
                {
                    appVersion = AppVersionDataAccess.Latest(applicationId);

                    if (appVersion == null)
                        return retval = "This application has not been versioned and cannot be published";
                    appVersion = AppVersionDataAccess.Load(appVersion.ID, false);
                }
                else
                    appVersion = AppVersionDataAccess.Load(versionId, false);

                if (appVersion != null)
                {
                    List<string> imagesToCopy = new List<string>();

                    CompleteApplication app = appVersion.Application;

                    StringBuilder customerProgramApp = new StringBuilder();

                    string programName = ProgramDataAccess.GetProgramName(appVersion.Application.Application.ProgramId);
                    if (programName.Length > 0)
                    {
                        string customerName = ProgramDataAccess.GetCustomerName(appVersion.Application.Application.ProgramId);
                        if (customerName.Length > 0)
                        {
                            try
                            {
                                customerProgramApp.Append(customerName);
                                customerProgramApp.Append("/");
                                customerProgramApp.Append(programName);
                                customerProgramApp.Append("/");
                                customerProgramApp.Append(appVersion.Application.Application.Name);

                                foreach (Module m in app.Modules.Values)
                                {
                                    if (m is EmailModule)
                                    {
                                        imagesToCopy.AddRange(GetImagesToCopyFromEmailContent(m as EmailModule));

                                        Dictionary<string, string> newHtmlContent = new Dictionary<string, string>();
                                        foreach (KeyValuePair<string, string> kvp in (m as EmailModule).HtmlContent)
                                        {
                                            // replace image lib strings in html content
                                            string newContent = kvp.Value;
                                            foreach (string s in imagesToCopy)
                                            {
                                                string copy = s;
                                                copy = copy.Replace(ConfigurationManager.AppSettings["Image.Bucket"], ConfigurationManager.AppSettings["Public.Image.Bucket"]);
                                                copy = copy.Replace(".s3.", ".s3-website-" + ConfigurationManager.AppSettings["AWSRegion"] + ".");
                                                int index = copy.LastIndexOf("/");

                                                StringBuilder sb = new StringBuilder();
                                                sb.Append(copy.Substring(0, index));
                                                sb.Append("/");
                                                sb.Append(customerProgramApp);
                                                sb.Append("/");
                                                sb.Append(appVersion.VersionNumber.ToString());
                                                sb.Append("/");
                                                sb.Append(copy.Substring(index + 1));
                                                newContent = newContent.Replace(s, sb.ToString());
                                            }
                                            newHtmlContent.Add(kvp.Key, newContent);
                                        }
                                        (m as EmailModule).HtmlContent = newHtmlContent;
                                    }
                                }

                                UploadImages(customerProgramApp.ToString(), appVersion.VersionNumber, imagesToCopy);

                                AppVersion newAppVersion = new AppVersion();
                                newAppVersion.Application = app;
                                newAppVersion.ApplicationID = appVersion.ApplicationID;
                                newAppVersion.Created = appVersion.Created;
                                newAppVersion.Description = appVersion.Description;
                                newAppVersion.ID = appVersion.ID;
                                newAppVersion.ReleaseStateID = appVersion.ReleaseStateID;
                                newAppVersion.Restored = appVersion.Restored;
                                newAppVersion.UserDisplayName = appVersion.UserDisplayName;
                                newAppVersion.VersionNumber = appVersion.VersionNumber;

                                // Update cloud coordinator
                                UpdateNovaApplicationValue(username, applicationName, BasicSerializer.SerializeToJson<AppVersion>(newAppVersion));
                            }
                            catch(Exception Ex)
                            {
                                retval = Ex.Message;
                            }
                        }
                        else
                            retval = string.Format("A customer was not found for program: {0}. Only applications in the implementation library can be published.", programName);
                    }
                    else
                        retval = string.Format("A program was not found for application: {0}. Only applications in the implementation library can be published. This application must be in the best practices library", appVersion.Application.Application.Name);
                }
                else
                    retval = string.Format("The specified version of the application could not be loaded. Version Id = {0}", versionId);
            }
            return retval;
        }
    }
}
