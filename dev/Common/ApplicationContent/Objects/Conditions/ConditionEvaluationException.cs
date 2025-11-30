using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Conditions
{
	public class ConditionEvaluationException : Exception
	{
		public ConditionEvaluationException(Condition condition, string message): base (message)
		{
			this.Condition = condition;
		}
		public ConditionEvaluationException(Condition condition, string message, Exception innerException): base (message, innerException)
		{
			this.Condition = condition;
		}
		public Condition Condition { get; private set; }
	}
}
