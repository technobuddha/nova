using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;
using System.Text;


namespace Eliza.Nova.Common.ApplicationContent
{
	public static partial class Extensions
	{

		private static bool ThumbnailCallback()
		{
			return false;
		}

		public static byte[] GenerateThumbnail(this byte[] bytes)
		{
			using(var msin = new MemoryStream(bytes))
			{
				using(var image = Image.FromStream(msin))
				{
					var w	= image.Width;
					var h	= image.Height;

					if(w > 200 || h > 200)
					{
						if(w > h)	{ h = (int)Math.Round(((double)h/(double)w) * 200.0); w = 200; }
						else		{ w = (int)Math.Round(((double)w/(double)h) * 200.0); h = 200; }
					}

					using(var thumb = new Bitmap(image, new Size(w, h)))
					{
						using(var msout = new MemoryStream())
						{
							thumb.Save(msout, image.RawFormat);
							return msout.ToArray();
						}
					}
				}
			}
		}
	}
}
