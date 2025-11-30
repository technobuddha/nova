using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;

namespace Eliza.Nova.Common.ApplicationContent
{
	public static partial class Extensions
	{
		public static byte[] ToByteArray(this Stream stream)
		{
			byte[] buffer = new byte[16*1024];
			using(MemoryStream ms = new MemoryStream())
			{
				 int read;
				while ((read = stream.Read(buffer, 0, buffer.Length)) > 0)
					ms.Write(buffer, 0, read);

				return ms.ToArray();
			}
		}
	}
}
