// utils/withAuth.js
import { parseCookies } from 'nookies';

const withAuth = (WrappedComponent) => {
    const Wrapper = (props) => {
        // Component logic can go here
        return <WrappedComponent {...props} />;
    };

    Wrapper.getServerSideProps = async (ctx) => {
        const cookies = parseCookies(ctx);
        const user_data = cookies.user_data;

        if (!user_data) {
            return {
                redirect: {
                    destination: '/auth/login',
                    permanent: false,
                },
            };
        }

        return { props: {} };
    };


    return Wrapper;
};

export default withAuth;
