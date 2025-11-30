using Microsoft.Build.Framework;
using System.IO;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Build.Utilities;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Net;

namespace Microsoft.Build.Tasks
{
    public class FindLatestTeamProjectChangesetId : Microsoft.Build.Utilities.Task
    {
        // input parameter
        [Required]
        public string RepositoryPath { get; set; }

        [Output]
        public string LatestChangesetId
        {
            get; set;
        }


        private bool ValidateParameters()
        {
            if (String.IsNullOrEmpty(RepositoryPath))
            {
                return false;
            }
 
            return true;
        }

        private string GetChangesetId()
        {
            string changesetId = "0";
            Console.WriteLine("Use default Creds");
            Console.WriteLine("Repository path = " + RepositoryPath);


            var credentials = new NetworkCredential();
            var handler = new HttpClientHandler { Credentials = credentials };
            handler.UseDefaultCredentials = true;

            using (HttpClient client = new HttpClient(handler))
            {
                string uri = String.Format("http://dantfs01.elizacorp.com:8080/tfs/Engineering/_apis/tfvc/changesets?searchCriteria.itemPath={0}&api-version=2.0&$top=1", RepositoryPath);
                Console.WriteLine(uri);
                using (HttpResponseMessage response = client.GetAsync(uri).Result)
                {
                    response.EnsureSuccessStatusCode();
                    String responseBody = response.Content.ReadAsStringAsync().Result;
                    changesetId = responseBody.Substring(responseBody.IndexOf("\"changesetId\":") + 14);
                    changesetId = changesetId.Substring(0, changesetId.IndexOf(","));
                    Console.WriteLine("ResponseBody = " + responseBody);
                }
            }
            return changesetId;
        }

        // MSBuild tasks use the command pattern, this is where the magic happens,
        // refactor as needed
        public override bool Execute()
        {
            if (!ValidateParameters())
            {
                return false;
            }
            String changesetId = "0";

            try
            {
                changesetId = GetChangesetId();
            }
            catch (IOException)
            {
                // it might be smarter to just let this exception fly, depending on
                // how you want the task to behave
                return false;
            }
            LatestChangesetId = changesetId;
            return true;
        }


    }
}

