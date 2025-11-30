using Amazon.S3;
using Eliza.CloudX.AmazonWebServices.AwsDataAccess;
using Eliza.Nova.Common.ApplicationContent.Objects.AudioPrompts;
using Eliza.Nova.Common.NovaDataAccess.AudioPrompts;
using System.Configuration;
using System.IO;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Prompts
{
    public static class AudioPromptS3Storage
    {
        #region Save
        /// <summary>
        /// Saves the prompt to DB and S3
        /// </summary>
        public static void Save(AudioPrompt audioPrompt)
        {
            string s3Key = audioPrompt.Name + ".wav";

            switch (audioPrompt.StorageDevice)
            {
                case StorageDevice.S3:
                    break;
                case StorageDevice.Memory:
                    UploadToS3(audioPrompt.WavFile, s3Key);
                    audioPrompt.StorageDevice = StorageDevice.S3;
                    break;
            }
            AudioPromptDataAccess.Save(audioPrompt);
        }
        #endregion

        #region Delete
        /// <summary>
        /// Delete the prompt from DB and S3
        /// </summary>
        public static void Delete(AudioPrompt audioPrompt)
        {
            string s3Key = audioPrompt.Name + ".wav";

            switch (audioPrompt.StorageDevice)
            {
                case StorageDevice.S3:
                    {
                        audioPrompt.WavFile = AudioPromptS3Storage.DownloadFromS3(s3Key);
                        audioPrompt.StorageDevice = StorageDevice.Memory;

                        try
                        {
                            AudioPromptS3Storage.DeleteFromS3(s3Key);
                        }
                        finally { }
                        break;
                    }
                case StorageDevice.Memory:
                    break;
            }

            AudioPromptDataAccess.Delete(audioPrompt);
        }
        #endregion

        #region static methods
        public static byte[] DownloadFromS3(string name)
        {
            string awsEnvironment = ConfigurationManager.AppSettings["Audio.Environment"];
            string awsBucket = ConfigurationManager.AppSettings["Audio.Bucket"];
            S3 s3 = S3.S3Cache(awsEnvironment);

            using (Stream s = s3.GetStream(awsBucket, name))
            {
                int numToRead = (int)s.Length;
                byte[] bytes = new byte[numToRead];
                int numRead = 0;
                while (numToRead > 0)
                {
                    int byteCount = s.Read(bytes, numRead, numToRead);
                    if (byteCount == 0)
                        break;
                    numToRead -= byteCount;
                    numRead += byteCount;
                }

                return bytes;
            }
        }

        public static void UploadToS3(byte[] wavFile, string name)
        {
            string awsEnvironment = ConfigurationManager.AppSettings["Audio.Environment"];
            string awsBucket = ConfigurationManager.AppSettings["Audio.Bucket"];
            S3 s3 = S3.S3Cache(awsEnvironment);
            s3.UploadBytes(awsBucket, wavFile, name);
            s3.SetACL(awsBucket, name, S3CannedACL.PublicRead);
        }

        public static void DeleteFromS3(string name)
        {
            string awsEnvironment = ConfigurationManager.AppSettings["Audio.Environment"];
            string awsBucket = ConfigurationManager.AppSettings["Audio.Bucket"];
            S3 s3 = S3.S3Cache(awsEnvironment);
            s3.DeleteObject(awsBucket, name);
        }
        #endregion
        #region DownloadToFile
        /// <summary>
        /// Downloads the specified filename.
        /// </summary>
        /// <param name="filename">The filename.</param>
        public static void DownloadToFile(AudioPrompt audioPrompt, string filename)
        {
            if (audioPrompt.StorageDevice == StorageDevice.S3)
                File.WriteAllBytes(filename, DownloadFromS3(audioPrompt.Name + ".wav"));
            else
                File.WriteAllBytes(filename, audioPrompt.WavFile);
        }
        #endregion

    }
}
