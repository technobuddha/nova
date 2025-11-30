using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Designer.NovaContentTransformationsLibTests.Support
{
	internal static class HashPool
	{
		private	static	byte[]	seed	= new byte[] { 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 };

		public	static	string	Next()
		{
			for(int i = seed.Length;;)
			{
				if(++seed[i-1] > 16)
				{
					seed[i-1]	 = 0;
					if(--i == 0)
						throw new Exception("Apparently heat-death of the universe has happened");  //There are 1.46e+48 possibilities, at 1,000,000,000 tries per second it will take 46 nonnillion years
				}
				else
					break;
			}

			StringBuilder	id = new StringBuilder(seed.Length);
			for(int i = 0; i < seed.Length; ++i)
				id.Append( "01234567890abcdef"[seed[i]] );
			return id.ToString();
		}
	}
}
