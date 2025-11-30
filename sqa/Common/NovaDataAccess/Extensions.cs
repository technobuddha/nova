using Npgsql;
using System;

namespace Eliza.Nova.Common.NovaDataAccess
{
    public static class Extensions
    {
        #region Reader
        public static T Get<T>(this NpgsqlDataReader reader, string name)
        {
            var t = reader[name];
            if (t == DBNull.Value) return default(T);
            return (T)t;
        }
        #endregion
    }
}

