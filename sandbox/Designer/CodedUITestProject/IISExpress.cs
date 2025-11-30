using System;
using System.Diagnostics;
using System.Threading;

namespace CodedUITestProject
{
    public class IISExpress
    {
        readonly string AppLocation = System.IO.Path.GetFullPath(System.IO.Path.Combine(System.Environment.CurrentDirectory, @"..\..\..\..\InteractionDesignerUI"));
        
        public readonly int Port = 57459;

        private Process _iisProcess;

        public IISExpress()
        {
            Start();
        }
        ~IISExpress()
        {
            Stop();
        }

        void Start()
        {
            var thread = new Thread(StartIisExpress) { IsBackground = true };

            thread.Start();
        }

        void Stop()
        {
            try
            {
                if (!_iisProcess.HasExited)
                {
                    _iisProcess.CloseMainWindow();
                }

                _iisProcess.Dispose();
            }
            catch 
            { 
            }

        }
 
        private void StartIisExpress()
        {
            var startInfo = new ProcessStartInfo()
            {
                WindowStyle = ProcessWindowStyle.Normal,
                ErrorDialog = true,
                LoadUserProfile = true,
                CreateNoWindow = false,
                UseShellExecute = false,
                Arguments = string.Format(@"/path:""{0}"" /port:{1}", AppLocation, Port)
            };

            

            var programfiles = string.IsNullOrEmpty(startInfo.EnvironmentVariables["programfiles"])
                                ? startInfo.EnvironmentVariables["programfiles(x86)"]
                                : startInfo.EnvironmentVariables["programfiles"];

            startInfo.FileName = programfiles + "\\IIS Express\\iisexpress.exe";

            try
            {
                _iisProcess = new Process { StartInfo = startInfo };

                _iisProcess.Start();
                
                _iisProcess.WaitForExit();
            }
            catch(Exception)
            {
                _iisProcess.CloseMainWindow();
                _iisProcess.Dispose();
            }
        }
    }
}
