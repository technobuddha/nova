using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.CustomerDoc
{
    public class ConditionDisplayableValue
    {
        public static string GetCleanedVariableName(string variableName)
        {
            string cleanedVariableName = variableName;
            if (cleanedVariableName.StartsWith("User ") || cleanedVariableName.StartsWith("System ") || cleanedVariableName.StartsWith("Question "))
            {
                int spaceIndex = cleanedVariableName.ToString().IndexOf(' ');
                cleanedVariableName = cleanedVariableName.ToString().Substring(spaceIndex + 1);
            }

            return cleanedVariableName;
        }
        public static string ConvertDayOfWeekToString(string day)
        {
            int d = Convert.ToInt32(day);
            switch (d)
            {
                case 1: return "Sunday";
                case 2: return "Monday";
                case 3: return "Tuesday";
                case 4: return "Wednesday";
                case 5: return "Thursday";
                case 6: return "Friday";
                case 7: return "Saturday";
                default: return String.Empty;
            }
        }

        public static string ConvertMonthOfYearToString(string day)
        {
            int d = Convert.ToInt32(day);
            switch (d)
            {
                case 1: return "January";
                case 2: return "February";
                case 3: return "March";
                case 4: return "April";
                case 5: return "May";
                case 6: return "June";
                case 7: return "July";
                case 8: return "August";
                case 9: return "September";
                case 10: return "October";
                case 11: return "November";
                case 12: return "December";
                default: return String.Empty;
            }
        }
        public static string GetConditionAsString(ConditionExpression condition, string value)
        {
            string s = value;
            if (condition is ConditionDateExpression)
            {
                ConditionDateExpression de = condition as ConditionDateExpression;
                if (de.ValueSource == ConditionDateValueSource.DEFINITION)
                    s = ConditionDisplayableValue.GetCleanedVariableName(value);

                else if (de.DateElements == ConditionDateElements.DAYOFWEEK)
                    s = ConvertDayOfWeekToString(value);

                else if (de.DateElements == ConditionDateElements.MONTH)
                    s = ConvertMonthOfYearToString(value);

                else if (de.DateElements == ConditionDateElements.DAYINMONTH)
                    s = "day in month: " + value;
            }
            else if (condition is ConditionDateIntervalExpression)
            {
                ConditionDateIntervalExpression conditionDateIntervalExpression = condition as ConditionDateIntervalExpression;

                s = ConditionDisplayableValue.GetCleanedVariableName(value);

                StringBuilder sb = new StringBuilder();
                if (conditionDateIntervalExpression.NumberOfDays.ToString().Length > 0)
                {
                    sb.Append(conditionDateIntervalExpression.NumberOfDays.ToString());
                    sb.Append(" days ");
                }

                if (conditionDateIntervalExpression.RelationOperator == ConditionDateRelationOperator.BEFOREORAFTER)
                    sb.Append("before or after");
                else
                    sb.Append(conditionDateIntervalExpression.RelationOperator.ToString().ToLower());
                sb.Append(" ");
                sb.Append(s);
                s = sb.ToString();
            }
            return s;
        }
        /// <summary>
        /// Gets content for a ConditionExpression
        /// </summary>
        /// <param name="condition">condition to get content for</param>
        /// <returns></returns>
        public string GetConditionExpressionContent(ConditionExpression condition, bool excludeQuestionLabel, bool isBulleted)
        {
            StringBuilder retval = new StringBuilder();

            string conditionVariable = GetCleanedVariableName(condition.ConditionVariable.ToString());

            if (excludeQuestionLabel == false )
            {
                retval.Append(conditionVariable);
                if (!(condition is ConditionDateExpression))
                    retval.Append(" = ");
                else
                    retval.Append(" ");

            }
            string conditionOperator = GetEnumDescription(condition.ConditionOperator);
            const string isString = "is";
            if (condition.ConditionOperator.ToString().ToLower() != isString)
            {
                if (condition.ConditionOperator.ToString().ToLower().StartsWith(isString) == true)
                    conditionOperator = condition.ConditionOperator.ToString().Substring(isString.Length);
                retval.Append(conditionOperator);
                retval.Append(" ");
            }
            int i = 0;
            foreach (string value in condition.ConditionValues)
            {
                if (String.Compare(value, "default", true) != 0)
                {
                    string conditionValue = GetConditionAsString(condition, value);

                    if (i > 0)
                        retval.Append(" OR ");

                    retval.Append(conditionValue);
                    i++;
                }
            }
            if (excludeQuestionLabel == true)
                retval.Append(" = ");
            return retval.ToString();
        }
        public static string GetEnumDescription(Enum value)
        {
            FieldInfo fi = value.GetType().GetField(value.ToString());

            DescriptionAttribute[] attributes =
                (DescriptionAttribute[])fi.GetCustomAttributes(typeof(DescriptionAttribute), false);

            if (attributes != null && attributes.Length > 0)
                return attributes[0].Description;
            else
                return value.ToString();
        }

        /// <summary>
        /// Gets content for a ConditionGroup
        /// </summary>
        /// <param name="condition">condition to get content for</param>
        /// <returns></returns>
        public List<string> GetConditionGroupContent(ConditionGroup conditionGroup, bool includeQuestionLabel, bool isBulleted)
        {
            List<string> conditionContent = new List<string>();
            foreach (Condition condition in conditionGroup.Conditions)
            {
                if (condition is ConditionExpression)
                    conditionContent.Add(GetConditionExpressionContent(condition as ConditionExpression, includeQuestionLabel, isBulleted));
                else
                {
                    if ((condition as ConditionGroup).ConditionConjunction == ConditionConjunction.AND)
                        conditionContent.Add("IF ALL of the following conditions:");
                    else
                        conditionContent.Add("IF ANY of the following conditions:");
                    conditionContent.AddRange(GetConditionGroupContent(condition as ConditionGroup, includeQuestionLabel, true));
                }
            }

            return conditionContent;
        }


        public string[] ToStringArray(ConditionBlock moduleComponent)
        {
            List<string> retval = new List<string>();

            if (moduleComponent.Condition is ConditionExpression)
                retval.Add(GetConditionExpressionContent(moduleComponent.Condition as ConditionExpression, false, false));
            else
            {
                ConditionGroup conditionGroup = moduleComponent.Condition as ConditionGroup;

                if (conditionGroup.ConditionConjunction == ConditionConjunction.AND)
                    retval.Add("IF ALL of the following conditions:");
                else
                    retval.Add("IF ANY of the following conditions:");

                retval.AddRange(GetConditionGroupContent(conditionGroup, false, true));

            }

            return retval.ToArray();
        }
    }

}
