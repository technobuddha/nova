using Amazon.S3.Model;
using Eliza.CloudX.AmazonWebServices.AwsDataAccess;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.IO;
using System.Text;
using System.Text.RegularExpressions;

namespace Eliza.Nova.Common.Publishing
{
    /// <summary>
    /// Email Application Publisher class. This class specializes the default publishing functionality for email applications.
    /// By default, publishing means to update the application object in the cloud coordinator by setting the 'NovaApplication' key/value
    /// pair with a JSON serialized AppVersion object. The specialized publishing functionality replaces the URL of images in the email modules 
    /// with a new URL to a publicly accessable bucket on S3 and copies the images to that bucket. The new content is wrapped in a new
    /// AppVersion object and written to the application object in the cloud coordinator.
    /// </summary>
    public class EmailApplicationPublisher : ApplicationPublisher
    {
        protected string CustomerProgramApp = String.Empty;

        /// <summary>
        /// constructor
        /// </summary>
        /// <param name="appVersion">AppVersion object to write to cloudcoordinator application object</param>
        /// <param name="customerProgramApplication">Part of path in new URL to images</param>
        public EmailApplicationPublisher(AppVersion appVersion, string customerProgramApplication) : base(appVersion)
        {
            CustomerProgramApp = customerProgramApplication;
        }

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

        /// <summary>
        /// Uploads images to the public image bucket in S3
        /// </summary>
        /// <param name="customerProgramApp">customer/program/application path</param>
        /// <param name="versionNumber">version number of application</param>
        /// <param name="imagesToCopy">list of images to copy to S3</param>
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
        /// Specialized Publish functionality
        /// </summary>
        public override void Publish()
        {
            List<string> imagesToCopy = new List<string>();
            foreach (Module m in AppVersion.Application.Modules.Values)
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
                            sb.Append(CustomerProgramApp);
                            sb.Append("/");
                            sb.Append(AppVersion.VersionNumber.ToString());
                            sb.Append("/");
                            sb.Append(copy.Substring(index + 1));
                            newContent = newContent.Replace(s, sb.ToString());
                        }
                        newHtmlContent.Add(kvp.Key, newContent);
                    }
                    (m as EmailModule).HtmlContent = newHtmlContent;
                }
            }

            UploadImages(CustomerProgramApp.ToString(), AppVersion.VersionNumber, imagesToCopy);

            AppVersion newAppVersion = new AppVersion();
            newAppVersion.Application = AppVersion.Application;
            newAppVersion.ApplicationID = AppVersion.ApplicationID;
            newAppVersion.Created = AppVersion.Created;
            newAppVersion.Description = AppVersion.Description;
            newAppVersion.ID = AppVersion.ID;
            newAppVersion.ReleaseStateID = AppVersion.ReleaseStateID;
            newAppVersion.Restored = AppVersion.Restored;
            newAppVersion.UserDisplayName = AppVersion.UserDisplayName;
            newAppVersion.VersionNumber = AppVersion.VersionNumber;

            // Update cloud coordinator
            UpdateNovaApplicationValue(Username, ApplicationName, BasicSerializer.SerializeToJson<AppVersion>(newAppVersion));
        }
    }
}
