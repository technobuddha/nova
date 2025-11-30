using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Web;

namespace TypeScriptUnitTests
{
	public class DesignerCopier
	{
		public static List<string> GetReferencePaths()
		{
			List<string> paths = new List<string>();
			paths.Add("./DesignerClone/viewSOC/Identity.js");
			paths.Add("./DesignerClone/viewSOC/Member Metadata.js");
			return paths;
		}
		public static void CopyJSFiles()
		{
			string destinationRootFolder =  AppDomain.CurrentDomain.BaseDirectory;
			string sourceRootFolder = destinationRootFolder + "..\\NOVADesigner\\Scripts\\";
			destinationRootFolder = destinationRootFolder + "DesignerClone\\";
			DirectoryCopy(sourceRootFolder, destinationRootFolder, true, "*.js");
		}

    private static void DirectoryCopy(string sourceDirName, 
		 string destDirName, 
		 bool copySubDirs,
		 string filePattern)
    {
        // Get the subdirectories for the specified directory.
        DirectoryInfo dir = new DirectoryInfo(sourceDirName);

        if (!dir.Exists)
        {
            throw new DirectoryNotFoundException(
                "Source directory does not exist or could not be found: "
                + sourceDirName);
        }

        DirectoryInfo[] dirs = dir.GetDirectories();
        // If the destination directory doesn't exist, create it.
        if (!Directory.Exists(destDirName))
        {
            Directory.CreateDirectory(destDirName);
        }

        // Get the files in the directory and copy them to the new location.
        FileInfo[] files = dir.GetFiles(filePattern);
        foreach (FileInfo file in files)
        {
            string temppath = Path.Combine(destDirName, file.Name);
				if (File.Exists(temppath))
				{
					FileInfo destFile = new FileInfo(temppath);
					if (destFile.LastWriteTime <= file.LastWriteTime)
						continue;
				}

            file.CopyTo(temppath, true);
        }

        // If copying subdirectories, copy them and their contents to new location.
        if (copySubDirs)
        {
            foreach (DirectoryInfo subdir in dirs)
            {
                string temppath = Path.Combine(destDirName, subdir.Name);
                DirectoryCopy(subdir.FullName, temppath, copySubDirs, filePattern);
            }
        }
    }
	}
}