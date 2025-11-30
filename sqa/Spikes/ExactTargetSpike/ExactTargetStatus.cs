using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace Eliza.Services.EmailProvider.ExactTarget
{
	public class ExactTargetStatus
	{
		public string Staus { get; set; }
		public string StausMessage { get; set; }

		public ExactTargetStatus(string status, string statusMassage)
		{
			Staus = status;
			StausMessage = statusMassage;
		}
	}
}