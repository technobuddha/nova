using Eliza.Nova.Common.ApplicationContent.Objects.Directories;
using Newtonsoft.Json;
using Npgsql;
using NpgsqlTypes;
using System;
using System.Collections.Generic;

namespace Eliza.Nova.Common.NovaDataAccess.Directories
{
	public static class DirectoryDataAccess
	{
		public static string List()
		{
			List<DirectoryLeaf>				nodes			= new List<DirectoryLeaf>();
			Dictionary<int, DirectoryLeaf>	directoryLookup	= new Dictionary<int,DirectoryLeaf>();
			Dictionary<int, DirectoryLeaf>	customerLookup	= new Dictionary<int,DirectoryLeaf>();
			Dictionary<int, DirectoryLeaf>	programLookup	= new Dictionary<int,DirectoryLeaf>();

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT id, parentid, name, level FROM directory ORDER BY level, name", conn))
				{
					NpgsqlDataReader reader = command.ExecuteReader();
					while(reader.Read())
					{
						int			ID				= (int)		reader["id"];
						int?		parentID		= (reader["parentID"] is DBNull) ? (int?)null : (int?)(int)reader["parentID"];
						string		name			= (string)	reader["name"];
						int			level			= (int)		reader["level"];

						if(parentID.HasValue)
						{
							DirectoryType	type	= DirectoryType.Folder;

							DirectoryLeaf	leaf = new DirectoryLeaf(type, ID, name, level);
							directoryLookup[parentID.Value].Children.Add(leaf);
							directoryLookup.Add(ID, leaf);
						}
						else
						{
							DirectoryType	type;

							if(ID == 0)
								type = DirectoryType.Root0;
							else
								type = DirectoryType.Root1;

							DirectoryLeaf	leaf = new DirectoryLeaf(type, ID, name, level);

							directoryLookup.Add(ID, leaf);
							nodes.Add(leaf);
						}
					}
					reader.Close();
				}

				using(NpgsqlCommand command = new NpgsqlCommand("SELECT id, name, directoryid FROM customers ORDER BY name", conn))
				{
					NpgsqlDataReader reader = command.ExecuteReader();
					while(reader.Read())
					{
						int			ID				= (int)		reader["id"];
						string		name			= (string)	reader["name"];
						int			directoryID		= (int)		reader["directoryid"];

						DirectoryLeaf leaf = new DirectoryLeaf(DirectoryType.Customer, ID, name);
						directoryLookup[directoryID].Children.Add(leaf);
						customerLookup.Add(ID, leaf);
					}
					reader.Close();
				}

				using(NpgsqlCommand command = new NpgsqlCommand("SELECT id, name, directoryid, customerid FROM programs ORDER BY name", conn))
				{
					NpgsqlDataReader reader = command.ExecuteReader();
					while(reader.Read())
					{
						int			ID				= (int)		reader["id"];
						string		name			= (string)	reader["name"];
						int?		directoryID		= (reader["directoryID"] is DBNull) ? (int?)null : (int?)(int)reader["directoryID"];
						int?		customerID		= (reader["customerID"] is DBNull)  ? (int?)null : (int?)(int)reader["customerID"];

						DirectoryLeaf leaf = new DirectoryLeaf(DirectoryType.Program, ID, name);

						if(directoryID.HasValue)
							directoryLookup[directoryID.Value].Children.Add(leaf);
						else
							customerLookup[customerID.Value].Children.Add(leaf);
						programLookup.Add(ID, leaf);
					}
					reader.Close();
				}

				using(NpgsqlCommand command = new NpgsqlCommand("SELECT id, name, programid FROM applications ORDER BY name", conn))
				{
					NpgsqlDataReader reader = command.ExecuteReader();
					while(reader.Read())
					{
						int			ID				= (int)		reader["id"];
						string		name			= (string)	reader["name"];
						int			programID		= (int)		reader["programid"];

						DirectoryLeaf leaf = new DirectoryLeaf(DirectoryType.Application, ID, name);
						programLookup[programID].Children.Add(leaf);
					}
					reader.Close();
				}

				conn.Close();
			}

			return JsonConvert.SerializeObject(nodes, Formatting.None, new JsonSerializerSettings{ TypeNameHandling = TypeNameHandling.None });
		}

		public	static int New(int parentID, out string name)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				int		count	= 1;
				name	= "New Folder";

				while(true)
				{
					using(NpgsqlCommand c = new NpgsqlCommand("SELECT id FROM directory WHERE parentid = :parentID AND name = :name", conn))
					{
						c.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text,		name			));
						c.Parameters.Add(PostgreSQLClient.Parameter("parentID",		NpgsqlDbType.Integer,	parentID		));
						if(c.ExecuteScalar() == null)	break;
						name = string.Format("New Folder ({0})", ++count);
					}
				}

				int	directoryID;
				using(NpgsqlCommand c = new NpgsqlCommand("SELECT nextval('directory_id_seq')", conn))
				{
					directoryID = (int)(long)c.ExecuteScalar();
				}

				using(NpgsqlCommand c = new NpgsqlCommand("INSERT INTO directory(id, name, parentid) VALUES(:id, :name, :parentID)", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("id",			NpgsqlDbType.Integer,	directoryID	));
					c.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text,		name			));
					c.Parameters.Add(PostgreSQLClient.Parameter("parentID",		NpgsqlDbType.Integer,	parentID		));
					c.ExecuteNonQuery();
				}

				conn.Close();

				return directoryID;
			}
		}

		public	static string Rename(int ID,  string name)
		{
			string	newName	= name;

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				int	parentID;
				using(NpgsqlCommand c = new NpgsqlCommand("SELECT parentid FROM directory WHERE id = :id", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("id",		NpgsqlDbType.Integer,	ID		));
					parentID = (int)(c.ExecuteScalar());
				}

				int		count	= 1;
				while(true)
				{
					using(NpgsqlCommand c = new NpgsqlCommand("SELECT id FROM directory WHERE parentid = :parentID AND name = :name AND id != :id", conn))
					{
						c.Parameters.Add(PostgreSQLClient.Parameter("parentID",		NpgsqlDbType.Integer,	parentID		));
						c.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text,		newName		));
						c.Parameters.Add(PostgreSQLClient.Parameter("id",			NpgsqlDbType.Integer,	ID			));
						if(c.ExecuteScalar() == null)	break;
						newName = string.Format("{0} ({1})", name, ++count);
					}
				}

				using(NpgsqlCommand c = new NpgsqlCommand("UPDATE directory SET name = :name WHERE id = :id", conn))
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
				using(NpgsqlCommand c = new NpgsqlCommand("DELETE FROM directory WHERE id = :id", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("id",		NpgsqlDbType.Integer,	ID			));
					c.ExecuteNonQuery();
				}

				conn.Close();
			}
		}

		public static List<string> Paths()
		{
			List<string>	paths	= new List<string>();

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT path FROM directory ORDER BY path", conn))
				{
					NpgsqlDataReader reader = command.ExecuteReader();
					while(reader.Read())
					{
						string		path			= (string)	reader["path"];
						paths.Add(path);
					}
					reader.Close();
				}
				conn.Close();
			}

			return paths;
		}
	}
}