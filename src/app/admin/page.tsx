import ItemLink from '@/components/item/ItemLink';
import { Badge, Col, Container, Row, Table } from 'react-bootstrap';
import { prisma } from '@/lib/prisma';
import { adminProtectedPage } from '@/lib/page-protection';
import { auth } from '@/lib/auth';
import { formatDate } from '@/lib/sampleItems';

// Always show the current posts and users
export const dynamic = 'force-dynamic';

/** Admin page: every post on the site, plus every user account. Only admins can open it. */
const AdminPage = async () => {
  const session = await auth();
  adminProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
  );
  const items = await prisma.item.findMany({ orderBy: { postedAt: 'desc' } });
  const users = await prisma.user.findMany({ orderBy: { email: 'asc' } });

  return (
    <main>
      <Container id="admin" className="py-4">
        <Row className="mb-4">
          <Col>
            <h1>All Posts</h1>
            <p className="text-muted">Every lost and found post on the site ({items.length}).</p>
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Posted</th>
                  <th>Posted by</th>
                  <th>Reward</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <ItemLink itemId={item.id}>{item.title}</ItemLink>
                    </td>
                    <td className="text-capitalize">{item.type}</td>
                    <td>{item.location}</td>
                    <td>{formatDate(item.postedAt)}</td>
                    <td>{item.owner}</td>
                    <td>{item.reward ? `$${item.reward}` : ''}</td>
                    <td>
                      <Badge bg={item.status === 'active' ? 'success' : 'secondary'} className="text-capitalize">
                        {item.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Col>
        </Row>
        <Row>
          <Col>
            <h2>Users</h2>
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Col>
        </Row>
      </Container>
    </main>
  );
};

export default AdminPage;
