using Npgsql;
using NpgsqlTypes;
using System;
using System.Collections.Generic;

namespace Eliza.Nova.Common.NovaDataAccess.Programs
{
	public static class ProgramDataAccess
	{
		public	static int New(int? directoryID, int? customerID, out string name)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				int		count	= 1;
				name	= "New Program";

                while (true)
				{
					using(NpgsqlCommand c = new NpgsqlCommand("SELECT id FROM programs WHERE directoryid = :directoryID AND name = :name", conn))
					{
						c.Parameters.Add(PostgreSQLClient.Parameter("name",				NpgsqlDbType.Text,		name			));
						c.Parameters.Add(PostgreSQLClient.Parameter("directoryID",		NpgsqlDbType.Integer,	directoryID	));
						c.Parameters.Add(PostgreSQLClient.Parameter("customerID",		NpgsqlDbType.Integer,	customerID	));
						if(c.ExecuteScalar() == null)	break;
						name = string.Format("New Program ({0})", ++count);
					}
				}
                if ( (customerID != null) && (String.Compare(name, "New Program") == 0) )
                    name = UniqueName("New Program", (int)customerID);


                int	programID;
				using(NpgsqlCommand c = new NpgsqlCommand("SELECT nextval('programs_id_seq')", conn))
				{
					programID = (int)(long)c.ExecuteScalar();
				}

				using(NpgsqlCommand c = new NpgsqlCommand("INSERT INTO programs(id, name, directoryid, customerID) VALUES(:id, :name, :directoryID, :customerID)", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("id",			NpgsqlDbType.Integer,	programID		));
					c.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text,		name			));
					c.Parameters.Add(PostgreSQLClient.Parameter("directoryID",	NpgsqlDbType.Integer,	directoryID	));
					c.Parameters.Add(PostgreSQLClient.Parameter("customerID",	NpgsqlDbType.Integer,	customerID	));
					c.ExecuteNonQuery();
				}

				conn.Close();

				return programID;
			}
		}

		public	static string Rename(int ID, string name)
		{
			string	newName	= name;

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				int?	directoryID	= null;
				int?	customerID	= null;

				using(NpgsqlCommand c = new NpgsqlCommand("SELECT directoryid, customerid FROM programs WHERE id = :id", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("id",		NpgsqlDbType.Integer,	ID		));

					NpgsqlDataReader r = c.ExecuteReader();
					while(r.Read())
					{
						directoryID		= (r["directoryID"] is DBNull) ? (int?)null : (int?)(int)r["directoryID"];
						customerID		= (r["customerID"]  is DBNull) ? (int?)null : (int?)(int)r["customerID"];
					}
					r.Close();
				}

				int		count	= 1;
				if(directoryID.HasValue)
				{
					while(true)
					{
						using(NpgsqlCommand c = new NpgsqlCommand("SELECT id FROM programs WHERE directoryid = :directoryID AND name = :name AND id != :id", conn))
						{
							c.Parameters.Add(PostgreSQLClient.Parameter("directoryID",	NpgsqlDbType.Integer,	directoryID	));
							c.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text,		newName		));
							c.Parameters.Add(PostgreSQLClient.Parameter("id",			NpgsqlDbType.Integer,	ID			));
							if(c.ExecuteScalar() == null)	break;
							newName = string.Format("{0} ({1})", name, ++count);
						}
					}
				}
				else
				{
					while(true)
					{
						using(NpgsqlCommand c = new NpgsqlCommand("SELECT id FROM programs WHERE customerid = :customerID AND name = :name AND id != :id", conn))
						{
							c.Parameters.Add(PostgreSQLClient.Parameter("customerID",	NpgsqlDbType.Integer,	customerID	));
							c.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text,		newName		));
							c.Parameters.Add(PostgreSQLClient.Parameter("id",			NpgsqlDbType.Integer,	ID			));
							if(c.ExecuteScalar() == null)	break;
							newName = string.Format("{0} ({1})", name, ++count);
						}
					}
				}

				using(NpgsqlCommand c = new NpgsqlCommand("UPDATE programs SET name = :name WHERE id = :id", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("id",		NpgsqlDbType.Integer,	ID			));
					c.Parameters.Add(PostgreSQLClient.Parameter("name",		NpgsqlDbType.Text,		newName		));
					c.ExecuteNonQuery();
				}

				conn.Close();
			}

			return newName;
		}

		public	static void Delete(int ID)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand c = new NpgsqlCommand("DELETE FROM programs WHERE id = :id", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("id",		NpgsqlDbType.Integer,	ID			));
					c.ExecuteNonQuery();
				}

				conn.Close();
			}
		}


        public static string GetProgramName(int? programId)
        {
            string programName = String.Empty;
            using (NpgsqlConnection conn = PostgreSQLClient.Connect())
            {
                using (NpgsqlCommand c = new NpgsqlCommand("select p.name from programs p where p.id = :id", conn))
                {
                    c.Parameters.Add(new NpgsqlParameter { ParameterName = "id", NpgsqlDbType = NpgsqlDbType.Integer, Value = programId });
                    NpgsqlDataReader r = c.ExecuteReader();
                    while (r.Read())
                    {
                        programName = (string)r["name"];
                    }
                    r.Close();
                }

                conn.Close();
            }
            return programName;
        }

        public static string GetCustomerName(int? programId)
		{
			string customerName = String.Empty;
			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				//select c.name from customers c, programs p where p.id= 106 and c.id = p.customerid
				using (NpgsqlCommand c = new NpgsqlCommand("select c.name from customers c, programs p where p.id = :id and c.id = p.customerid", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("id", NpgsqlDbType.Integer, programId ));
					NpgsqlDataReader r = c.ExecuteReader();
					while (r.Read())
					{
						customerName = (string)r["name"];
					}
					r.Close();
				}

				conn.Close();
			}
			return customerName;
		}

		public static List<string> UniqueNames()
		{
			List<string>	names	= new List<string>();

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT DISTINCT LOWER(name) AS name FROM programs ORDER BY LOWER(name)", conn))
				{
					using(NpgsqlDataReader reader = command.ExecuteReader())
					{
						while(reader.Read())
						{
							names.Add((string)(reader["name"]));
						}
						reader.Close();
					}
				}

				conn.Close();
			}

			return names;
		}

		public static int? FindFirstByName(string programNameToFind)
		{
			int? result = null;
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT * FROM programs WHERE name = :name", conn))
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("name", NpgsqlDbType.Text, programNameToFind ));
					using(NpgsqlDataReader reader = command.ExecuteReader())
					{
						if(reader.Read())
						{
							result = (int) reader["id"];
						}
						reader.Close();
					}
				}

				conn.Close();
			}

			return result;
		}

        public static string UniqueName(string baseName, int customerID)
        {
            string name = baseName;
            int count = 1;

            while (!CheckName(customerID, name))
                name = string.Format("{0} ({1})", baseName, ++count);
            return name;
        }

        public static bool CheckName(int customerID, string programName)
        {
            bool result = false;

            using (NpgsqlConnection conn = PostgreSQLClient.Connect())
            {
                using (NpgsqlCommand c = new NpgsqlCommand("SELECT 0 FROM programs WHERE customerid = :customerID AND name = :programName", conn))
                {
                    c.Parameters.Add(PostgreSQLClient.Parameter("customerID", NpgsqlDbType.Integer, customerID));
                    c.Parameters.Add(PostgreSQLClient.Parameter("programName", NpgsqlDbType.Text, programName));
                    result = (c.ExecuteScalar() == null);
                }
                conn.Close();
            }
            return result;
        }
    }
}