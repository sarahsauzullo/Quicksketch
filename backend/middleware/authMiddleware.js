import { AuthController } from "../controllers/authController.js";
/**
 * This middleware ensures that the user is currently authenticated. If not,
 * redirects to login with an error message.
 */
export  function ensureAuthenticated(req, res, next) {
    //get the authorization header from the request
    const authHeader= req.headers['authorization'];

    //extract the token from the authorization header
    //if the authorization header is not present, ?. returns undefined, and the token will be undefined as well
    //split(' ')[1] splits the authorization header into an array of two elements, the first element is the string "Bearer" 
    // and the second element is the token itself. The [1] index retrieves the token from the array.
    const token =authHeader?.split(' ')[1]; 

    
    if(!token){
        return next({status:401, message:"No token provided"});
    }

    //verify the token using the IsTokenValid method from the authController
    AuthController.IsTokenValid(token, (err, decodedToken) => {
        //if the token is invalid, return an error response with status code 401 (Unauthorized) and a message indicating that the token is invalid
        if(err){
            return next({status:401, message:"Invalid token"});
        }
        //if the token is valid, attach the decoded token to the 
        // request object for further use in the application
        req.user = decodedToken;
        next();//unlock the access to the next middleware or route handler in the chain
    });
}